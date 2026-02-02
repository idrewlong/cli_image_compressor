const sharp = require('sharp');
const fs = require('fs').promises;
const path = require('path');

/**
 * Compresses an image to WebP format targeting a specific file size
 */
async function compressImage(inputPath, outputPath, targetSizeKB, options = {}) {
  const {
    minQuality = 60,
    maxQuality = 90,
    maxIterations = 10,
    initialQuality = 85
  } = options;

  const targetSizeBytes = targetSizeKB * 1024;
  
  try {
    // Get image metadata
    const metadata = await sharp(inputPath).metadata();
    
    // Try initial compression with starting quality
    let quality = initialQuality;
    let buffer = await compressWithQuality(inputPath, quality);
    let fileSize = buffer.length;
    
    // If already under target size, we're done
    if (fileSize <= targetSizeBytes) {
      await fs.writeFile(outputPath, buffer);
      return {
        success: true,
        originalSize: (await fs.stat(inputPath)).size,
        compressedSize: fileSize,
        quality: quality,
        compressionRatio: ((1 - fileSize / (await fs.stat(inputPath)).size) * 100).toFixed(2)
      };
    }
    
    // Binary search for optimal quality
    let low = minQuality;
    let high = maxQuality;
    let bestBuffer = buffer;
    let bestQuality = quality;
    let iterations = 0;
    
    while (low <= high && iterations < maxIterations) {
      quality = Math.floor((low + high) / 2);
      buffer = await compressWithQuality(inputPath, quality);
      fileSize = buffer.length;
      
      if (fileSize <= targetSizeBytes) {
        // Size is good, try higher quality
        bestBuffer = buffer;
        bestQuality = quality;
        low = quality + 1;
      } else {
        // Size too large, reduce quality
        high = quality - 1;
      }
      
      iterations++;
    }
    
    // If we still can't get under target size with minimum quality, use minimum quality
    if (bestBuffer.length > targetSizeBytes) {
      bestBuffer = await compressWithQuality(inputPath, minQuality);
      bestQuality = minQuality;
    }
    
    // Write the best result
    await fs.writeFile(outputPath, bestBuffer);
    
    const originalSize = (await fs.stat(inputPath)).size;
    return {
      success: true,
      originalSize: originalSize,
      compressedSize: bestBuffer.length,
      quality: bestQuality,
      compressionRatio: ((1 - bestBuffer.length / originalSize) * 100).toFixed(2)
    };
    
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Compresses image with specific quality settings
 */
async function compressWithQuality(inputPath, quality) {
  return await sharp(inputPath)
    .webp({
      quality: quality,
      effort: 6, // Maximum compression effort
      smartSubsample: true // Better quality chroma subsampling
    })
    .toBuffer();
}

/**
 * Formats bytes to human-readable format
 */
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

/**
 * Checks if file is a supported image format
 */
function isSupportedImage(filename) {
  const supportedExtensions = ['.jpg', '.jpeg', '.png', '.tiff', '.tif', '.webp', '.gif', '.avif', '.heif', '.heic'];
  const ext = path.extname(filename).toLowerCase();
  return supportedExtensions.includes(ext);
}

module.exports = {
  compressImage,
  formatBytes,
  isSupportedImage
};
