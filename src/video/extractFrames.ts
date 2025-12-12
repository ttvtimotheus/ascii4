import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs-extra';
import { createTempDir } from '../util/temp';
import { checkFfmpeg } from '../util/process';

export async function extractFrames(videoPath: string, fps: number, width: number): Promise<string> {
  const hasFfmpeg = await checkFfmpeg();
  if (!hasFfmpeg) {
    throw new Error('ffmpeg not found in PATH. Please install ffmpeg.');
  }

  const tempDir = await createTempDir('ascii4-frames-');
  
  // We use png for quality, or jpg for speed? png is safer for transparency etc but jpg is faster.
  // ascii conversion doesn't need perfect fidelity. jpg is fine.
  // But png is cleaner. Let's stick to png or bmp (faster decoding?).
  // jpg is good enough.
  
  // Optimization: Resize in ffmpeg to width:-1 to reduce I/O
  // Filter: fps=fps,scale=width:-1
  
  const args = [
    '-i', videoPath,
    '-vf', `fps=${fps},scale=${width}:-1`,
    '-q:v', '2', // High quality jpg
    path.join(tempDir, 'frame_%05d.jpg')
  ];

  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args);
    
    p.on('error', (err) => {
      reject(new Error(`Failed to spawn ffmpeg: ${err.message}`));
    });

    p.on('close', (code) => {
      if (code === 0) {
        resolve(tempDir);
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });
  });
}
