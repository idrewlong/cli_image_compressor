# CLI Image Compressor

A high-performance command-line tool for compressing images to WebP format while maintaining excellent visual quality. Perfect for optimizing images for web usage by reducing file sizes to specific targets (e.g., under 1MB or 500KB).

## Features

- **High-quality compression** using Sharp library (fastest Node.js image processor)
- **Target file size** - Automatically adjusts quality to meet your size requirements
- **WebP format** - Modern image format with superior compression
- **Batch processing** - Process entire folders of images
- **Recursive mode** - Process subfolders with preserved directory structure
- **Detailed reporting** - See compression results for each file
- **Smart optimization** - Uses binary search to find optimal quality settings
- **Multiple formats** - Supports JPG, PNG, TIFF, WebP, GIF, AVIF, HEIF

## Prerequisites

Before you begin, make sure you have Node.js installed on your computer:

1. Visit https://nodejs.org/
2. Download and install the LTS (Long Term Support) version
3. Verify installation by opening your terminal/command prompt and typing:
   ```bash
   node --version
   ```
   You should see a version number like `v18.17.0` or similar

## Installation

### Step 1: Open Your Terminal

**On macOS:**
- Press `Cmd + Space` and type "Terminal"
- Or find Terminal in Applications > Utilities

**On Windows:**
- Press `Win + R`, type `cmd`, and press Enter
- Or search for "Command Prompt" in the Start menu

**On Linux:**
- Press `Ctrl + Alt + T`
- Or search for "Terminal" in your applications

### Step 2: Navigate to the Project Folder

Use the `cd` (change directory) command to navigate to where you downloaded this project:

```bash
cd /path/to/cli_image_compressor
```

For example:
- macOS/Linux: `cd /Users/yourname/Desktop/cli_image_compressor`
- Windows: `cd C:\Users\yourname\Desktop\cli_image_compressor`

**Tip:** You can drag the folder into the terminal window to automatically paste its path.

### Step 3: Install Dependencies

Run this command to install all required packages:

```bash
npm install
```

This will download and install all the necessary libraries. It may take a minute or two.

## Usage

### Quick Start Guide

**Step 1:** Create a folder for your images (or use an existing one)

Let's say you have a folder called `images` inside the project folder with your photos.

**Step 2:** Run the compression tool

Open terminal in the project folder and run:

```bash
node index.js ./images
```

This will compress all images in the `images` folder to 500KB or less and save them to a new folder called `compressed`.

**Step 3:** Find your compressed images

Look for a new folder called `compressed` in the same directory. Your optimized WebP images will be there.

### Understanding the Command

The basic command structure is:
```bash
node index.js <folder-with-images>
```

Breaking it down:
- `node` - Runs the Node.js program
- `index.js` - The main program file
- `./images` - The folder containing your images (`.` means current directory)

### Common Use Cases

**Compress to 500KB (default):**
```bash
node index.js ./images
```

**Compress to 1MB (1000KB):**
```bash
node index.js ./images -s 1000
```

**Compress to 300KB:**
```bash
node index.js ./images -s 300
```

**Save to a different output folder:**
```bash
node index.js ./images -o ./my-optimized-images
```

**Process images in subfolders too:**
```bash
node index.js ./images -r
```

**Combine multiple options:**
```bash
node index.js ./images -s 800 -o ./website-ready -r
```

### All Available Options

```bash
node index.js <input-folder> [options]
```

| Option | Description | Default |
|--------|-------------|---------|
| `-o, --output <folder>` | Folder where compressed images will be saved | `compressed` |
| `-s, --size <kb>` | Target file size in kilobytes (KB) | `500` |
| `-q, --quality <number>` | Starting quality level (1-100, higher is better) | `85` |
| `--min-quality <number>` | Lowest quality the tool can use | `60` |
| `--max-quality <number>` | Highest quality the tool can use | `90` |
| `-r, --recursive` | Also process images in subfolders | Off |
| `-h, --help` | Show help information | - |
| `-V, --version` | Show version number | - |

### Real-World Examples

**For a photography portfolio website:**
```bash
node index.js ./portfolio-photos -s 1000 -o ./website-images
```
Result: High-quality images under 1MB, perfect for full-screen display

**For a blog with many images:**
```bash
node index.js ./blog-images -s 300 -r
```
Result: Small, fast-loading images that won't slow down your pages

**For a product catalog:**
```bash
node index.js ./products -s 500 -o ./catalog-optimized
```
Result: Good balance between quality and loading speed

## Understanding the Results

When the tool runs, you'll see:

1. **Progress bar** - Shows how many images have been processed
2. **Per-image results** - For each image, you'll see:
   - Original file size vs. compressed size
   - Quality level used (60-90 scale)
   - Percentage of space saved
3. **Summary statistics** - Total files processed, total space saved

### Example Output

```
CLI Image Compressor

Found 10 image(s) to compress
Target size: 500 KB
Output folder: compressed

Progress |████████████████████| 100% | 10/10 files

Compression Complete!

DSC05273.jpg
   Original: 4.8 MB → Compressed: 487 KB
   Quality: 75 | Saved: 89.85%

DSC05274.jpg
   Original: 5.2 MB → Compressed: 495 KB
   Quality: 73 | Saved: 90.48%

Summary:
   Success: 10 files
   Total original size: 51.3 MB
   Total compressed size: 4.9 MB
   Total space saved: 46.4 MB (90.45%)
```

## Troubleshooting

### "node is not recognized" or "command not found"

**Problem:** Node.js is not installed or not in your system PATH.

**Solution:** 
1. Install Node.js from https://nodejs.org/
2. Restart your terminal after installation
3. Try the command again

### "Cannot find module 'sharp'" or similar errors

**Problem:** Dependencies are not installed.

**Solution:**
```bash
npm install
```

### Images are still too large

**Problem:** Some images can't be compressed below your target size without losing too much quality.

**Solution:**
- Lower your target size: `-s 400` instead of `-s 500`
- Lower the minimum quality: `--min-quality 50`
- Consider if the image needs to be that large for your use case

### Permission denied errors

**Problem:** You don't have permission to read the input folder or write to the output folder.

**Solution:**
- Make sure the input folder exists and you can access it
- Make sure you have write permissions in the current directory
- On macOS/Linux, you may need to use `sudo` (not recommended unless necessary)

### Output folder already has files

**Note:** The tool will overwrite existing files with the same name in the output folder. If you want to keep old versions, rename the output folder first or use a different output folder with the `-o` option.

## Supported Image Formats

The tool can read and convert these formats:

**Input formats:**
- JPEG/JPG (most common photo format)
- PNG (images with transparency)
- TIFF/TIF (high-quality uncompressed)
- WebP (already compressed, but can be optimized further)
- GIF (animated images)
- AVIF (newer format)
- HEIF/HEIC (iPhone photos)

**Output format:**
- WebP - A modern format that provides excellent compression while maintaining quality. Works in all modern web browsers (Chrome, Firefox, Safari, Edge).

## Frequently Asked Questions

**Q: Will this tool delete my original images?**  
A: No, your original images are never modified. Compressed images are saved to a separate output folder.

**Q: What is WebP and will it work on my website?**  
A: WebP is a modern image format supported by all current web browsers. It typically produces 25-35% smaller files than JPEG at the same quality level.

**Q: Why are some compressed images still larger than my target size?**  
A: If an image can't reach the target size even at the minimum quality setting (default 60), the tool will use the minimum quality. You can lower the minimum quality with `--min-quality 50`, but quality may suffer.

**Q: Can I compress just one image?**  
A: The tool is designed for folders. To compress one image, put it in a folder by itself and run the tool on that folder.

**Q: How long does it take?**  
A: Processing time depends on the number and size of images. Typically, it takes 1-3 seconds per image.

**Q: Can I use this for commercial projects?**  
A: Yes, this tool is released under the MIT License, which allows commercial use.

## How It Works (Technical Details)

The tool uses a smart algorithm to find the best quality setting:

1. Scans the input folder for supported image formats
2. For each image, uses binary search to find the optimal quality level
3. Converts to WebP format with advanced compression options:
   - `smartSubsample: true` - Better color quality
   - `effort: 6` - Maximum compression efficiency (slower but smaller files)
4. Preserves folder structure in the output directory
5. Reports detailed statistics on results

The quality adjustment works like this:
- Starts with quality 85 (high quality)
- Tests different quality levels between min (60) and max (90)
- Finds the highest quality that meets your target file size
- Typically converges in 3-5 iterations per image

## Tips for Best Results

**For website hero images (large, prominent images):**
```bash
node index.js ./hero-images -s 1000 -q 90
```
Use 1MB target with high quality for images that need to look sharp and professional.

**For photo galleries or thumbnails:**
```bash
node index.js ./gallery -s 300
```
Smaller target size is fine when images are viewed at smaller dimensions.

**For maximum quality (if you have room for larger files):**
```bash
node index.js ./images -s 1500 --min-quality 80 --max-quality 95
```
Allows higher quality settings for the best possible appearance.

**For maximum compression (when file size matters most):**
```bash
node index.js ./images -s 200 --min-quality 50 --max-quality 75
```
Prioritizes small file size over quality.

## License

MIT
