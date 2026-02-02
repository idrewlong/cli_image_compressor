#!/usr/bin/env node

const { program } = require('commander');
const { glob } = require('glob');
const path = require('path');
const fs = require('fs').promises;
const chalk = require('chalk');
const cliProgress = require('cli-progress');
const { compressImage, formatBytes, isSupportedImage } = require('./compressor');

/**
 * Main CLI program
 */
program
  .name('compress-images')
  .description('High-quality image compression CLI tool that converts images to WebP format')
  .version('1.0.0')
  .argument('<input-folder>', 'folder containing images to compress')
  .option('-o, --output <folder>', 'output folder for compressed images', 'compressed')
  .option('-s, --size <kb>', 'target file size in KB', '500')
  .option('-q, --quality <number>', 'initial quality (60-100)', '85')
  .option('--min-quality <number>', 'minimum quality threshold', '60')
  .option('--max-quality <number>', 'maximum quality threshold', '90')
  .option('-r, --recursive', 'process images in subfolders', false)
  .action(async (inputFolder, options) => {
    await processFolder(inputFolder, options);
  });

/**
 * Processes all images in a folder
 */
async function processFolder(inputFolder, options) {
  console.log(chalk.blue.bold('\n🖼️  CLI Image Compressor\n'));
  
  // Validate input folder
  try {
    const stats = await fs.stat(inputFolder);
    if (!stats.isDirectory()) {
      console.error(chalk.red(`Error: ${inputFolder} is not a directory`));
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red(`Error: Cannot access folder ${inputFolder}`));
    process.exit(1);
  }
  
  // Parse options
  const targetSizeKB = parseInt(options.size);
  const initialQuality = parseInt(options.quality);
  const minQuality = parseInt(options.minQuality);
  const maxQuality = parseInt(options.maxQuality);
  const outputFolder = options.output;
  const recursive = options.recursive;
  
  // Validate options
  if (isNaN(targetSizeKB) || targetSizeKB <= 0) {
    console.error(chalk.red('Error: Target size must be a positive number'));
    process.exit(1);
  }
  
  if (isNaN(initialQuality) || initialQuality < 1 || initialQuality > 100) {
    console.error(chalk.red('Error: Quality must be between 1 and 100'));
    process.exit(1);
  }
  
  // Find all image files
  const pattern = recursive 
    ? path.join(inputFolder, '**', '*') 
    : path.join(inputFolder, '*');
  
  let files = await glob(pattern, { nodir: true });
  files = files.filter(file => isSupportedImage(file));
  
  if (files.length === 0) {
    console.log(chalk.yellow('No supported image files found in the specified folder.'));
    console.log(chalk.gray('Supported formats: JPG, PNG, TIFF, WebP, GIF, AVIF, HEIF'));
    process.exit(0);
  }
  
  console.log(chalk.cyan(`Found ${files.length} image(s) to compress`));
  console.log(chalk.gray(`Target size: ${targetSizeKB} KB`));
  console.log(chalk.gray(`Output folder: ${outputFolder}\n`));
  
  // Create output folder
  await fs.mkdir(outputFolder, { recursive: true });
  
  // Create progress bar
  const progressBar = new cliProgress.SingleBar({
    format: 'Progress |' + chalk.cyan('{bar}') + '| {percentage}% | {value}/{total} files',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true
  });
  
  progressBar.start(files.length, 0);
  
  // Process each image
  const results = [];
  for (let i = 0; i < files.length; i++) {
    const inputPath = files[i];
    const filename = path.basename(inputPath, path.extname(inputPath));
    const relativePath = path.relative(inputFolder, path.dirname(inputPath));
    
    // Create output path maintaining folder structure
    const outputDir = path.join(outputFolder, relativePath);
    await fs.mkdir(outputDir, { recursive: true });
    const outputPath = path.join(outputDir, `${filename}.webp`);
    
    // Compress image
    const result = await compressImage(inputPath, outputPath, targetSizeKB, {
      minQuality,
      maxQuality,
      initialQuality
    });
    
    results.push({
      filename: path.relative(inputFolder, inputPath),
      ...result
    });
    
    progressBar.update(i + 1);
  }
  
  progressBar.stop();
  
  // Display results
  console.log(chalk.green.bold('\n✅ Compression Complete!\n'));
  
  let totalOriginalSize = 0;
  let totalCompressedSize = 0;
  let successCount = 0;
  let failCount = 0;
  
  results.forEach(result => {
    if (result.success) {
      successCount++;
      totalOriginalSize += result.originalSize;
      totalCompressedSize += result.compressedSize;
      
      const exceededTarget = result.compressedSize > targetSizeKB * 1024;
      const sizeColor = exceededTarget ? chalk.yellow : chalk.green;
      
      console.log(chalk.white(`📄 ${result.filename}`));
      console.log(`   ${chalk.gray('Original:')} ${formatBytes(result.originalSize)} → ${sizeColor('Compressed:')} ${sizeColor(formatBytes(result.compressedSize))}`);
      console.log(`   ${chalk.gray('Quality:')} ${result.quality} | ${chalk.gray('Saved:')} ${result.compressionRatio}%`);
      
      if (exceededTarget) {
        console.log(chalk.yellow(`   ⚠️  Warning: File exceeds target size of ${targetSizeKB} KB`));
      }
      console.log();
    } else {
      failCount++;
      console.log(chalk.red(`❌ ${result.filename}: ${result.error}\n`));
    }
  });
  
  // Summary
  console.log(chalk.blue.bold('📊 Summary:'));
  console.log(`   ${chalk.green('Success:')} ${successCount} files`);
  if (failCount > 0) {
    console.log(`   ${chalk.red('Failed:')} ${failCount} files`);
  }
  console.log(`   ${chalk.gray('Total original size:')} ${formatBytes(totalOriginalSize)}`);
  console.log(`   ${chalk.gray('Total compressed size:')} ${formatBytes(totalCompressedSize)}`);
  console.log(`   ${chalk.gray('Total space saved:')} ${formatBytes(totalOriginalSize - totalCompressedSize)} (${((1 - totalCompressedSize / totalOriginalSize) * 100).toFixed(2)}%)`);
  console.log();
}

// Run the program
program.parse();
