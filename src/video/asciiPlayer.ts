import fs from 'fs-extra';
import path from 'path';
import readline from 'readline';
import { extractFrames } from './extractFrames';
import { removeDir } from '../util/temp';
import { imageToAscii, AsciiOptions } from '../image/imageToAscii';

export async function playAscii(inputPath: string, options: { width: number, fps: number, color: AsciiOptions['color'] }) {
  console.log('Extracting frames...');
  const framesDir = await extractFrames(inputPath, options.fps, options.width);
  
  const files = (await fs.readdir(framesDir))
    .filter(f => f.endsWith('.jpg'))
    .sort();

  if (files.length === 0) {
    console.error('No frames extracted');
    return;
  }

  console.log(`Found ${files.length} frames. Starting playback...`);
  
  // Setup keyboard input
  readline.emitKeypressEvents(process.stdin);
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }

  let isPlaying = true;
  let currentIndex = 0;
  let interval: NodeJS.Timeout | null = null;
  
  // Clear screen once
  process.stdout.write('\x1b[2J');
  
  const renderFrame = async () => {
    if (currentIndex >= files.length) {
      cleanup();
      return;
    }
    
    const framePath = path.join(framesDir, files[currentIndex]);
    try {
      const ascii = await imageToAscii(framePath, {
        width: options.width,
        color: options.color
      });
      
      // Move to home
      process.stdout.write('\x1b[H');
      process.stdout.write(ascii);
      
      if (isPlaying) {
        currentIndex++;
      }
    } catch (e) {
      console.error(e);
      cleanup();
    }
  };

  const startLoop = () => {
    if (interval) clearInterval(interval);
    interval = setInterval(() => {
        if (isPlaying) renderFrame();
    }, 1000 / options.fps);
  };

  const stopLoop = () => {
    if (interval) clearInterval(interval);
    interval = null;
  };

  // Initial start
  startLoop();

  process.stdin.on('keypress', (str, key) => {
    if (key.name === 'q' || (key.ctrl && key.name === 'c')) {
      cleanup();
    } else if (key.name === 'space' || key.name === 'p') {
      isPlaying = !isPlaying;
    }
  });

  function cleanup() {
    stopLoop();
    if (process.stdin.isTTY) {
        process.stdin.setRawMode(false);
    }
    process.stdin.pause();
    removeDir(framesDir).catch(console.error);
    process.exit(0);
  }
}
