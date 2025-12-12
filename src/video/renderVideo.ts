import fs from 'fs-extra';
import path from 'path';
import { extractFrames } from './extractFrames';
import { createTempDir, removeDir } from '../util/temp';
import { imageToAsciiGrid, AsciiOptions } from '../image/imageToAscii';
import { renderGridToBuffer } from '../image/renderer';
import { encodeVideo } from './encodeVideo';

export async function renderVideo(
  inputPath: string, 
  outputPath: string, 
  options: { 
    width: number, 
    fps: number, 
    audio: boolean, 
    color: AsciiOptions['color'] 
  }
) {
  let sourceDir = '';
  let destDir = '';

  try {
    console.log('Extracting frames...');
    sourceDir = await extractFrames(inputPath, options.fps, options.width);
    destDir = await createTempDir('ascii4-render-');
    
    const files = (await fs.readdir(sourceDir))
      .filter(f => f.endsWith('.jpg'))
      .sort(); // Ensure order

    if (files.length === 0) {
      throw new Error('No frames extracted');
    }
    
    console.log(`Rendering ${files.length} frames...`);
    
    // Simple concurrency
    const CONCURRENCY = 4;
    for (let i = 0; i < files.length; i += CONCURRENCY) {
      const chunk = files.slice(i, i + CONCURRENCY);
      await Promise.all(chunk.map(async (file) => {
        const framePath = path.join(sourceDir, file);
        const grid = await imageToAsciiGrid(framePath, {
          width: options.width,
          color: options.color
        });
        
        const useColor = options.color !== 'none';
        const buffer = renderGridToBuffer(grid, useColor);
        
        // Output filename must match frame_XXXXX.png pattern for ffmpeg
        // Input was frame_XXXXX.jpg. We just change extension.
        const outFile = file.replace('.jpg', '.png');
        await fs.writeFile(path.join(destDir, outFile), buffer);
      }));
      
      // Progress
      if (i % 20 === 0) {
        process.stdout.write(`\rProcessed ${Math.min(i + CONCURRENCY, files.length)} / ${files.length} frames`);
      }
    }
    console.log('\nEncoding video...');
    
    await encodeVideo(destDir, outputPath, options.fps, inputPath, options.audio);
    
    console.log(`Done! Video saved to ${outputPath}`);

  } finally {
    console.log('Cleaning up...');
    if (sourceDir) await removeDir(sourceDir);
    if (destDir) await removeDir(destDir);
  }
}
