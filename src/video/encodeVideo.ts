import { spawn } from 'child_process';
import path from 'path';

export async function encodeVideo(
  framesDir: string, 
  outputPath: string, 
  fps: number, 
  originalVideoPath?: string,
  keepAudio: boolean = false
): Promise<void> {
  // Input frames
  const args = [
    '-framerate', fps.toString(),
    '-i', path.join(framesDir, 'frame_%05d.png'),
  ];
  
  // Audio input
  if (keepAudio && originalVideoPath) {
    args.push('-i', originalVideoPath);
  }
  
  // Encoding settings
  args.push(
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-y' // Overwrite output
  );
  
  // Mapping
  if (keepAudio && originalVideoPath) {
    args.push('-map', '0:v', '-map', '1:a', '-shortest');
  }
  
  args.push(outputPath);
  
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args);
    // Standard error is where ffmpeg prints progress
    // p.stderr.on('data', (data) => console.log(data.toString()));
    
    p.on('error', (err) => reject(new Error(`Failed to spawn ffmpeg: ${err.message}`)));
    p.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
  });
}
