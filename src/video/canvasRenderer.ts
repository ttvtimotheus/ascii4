import { createCanvas } from '@napi-rs/canvas';
import { AsciiGrid } from '../image/imageToAscii';

export function renderGridToBuffer(grid: AsciiGrid, useColor: boolean): Buffer {
  // Font settings
  const fontSize = 12;
  const charWidth = fontSize * 0.6; // Approximate for monospace. 
  const lineHeight = fontSize;
  
  const canvasWidth = Math.ceil(grid.width * charWidth);
  const canvasHeight = Math.ceil(grid.height * lineHeight);
  
  const canvas = createCanvas(canvasWidth, canvasHeight);
  const ctx = canvas.getContext('2d');
  
  // Background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  
  // Text settings
  ctx.font = `${fontSize}px monospace`; // System monospace
  ctx.textBaseline = 'top';
  
  // Optimization: Batch draw calls by color?
  // Drawing char by char is slow in Canvas API usually.
  // But for 120x60 = 7200 calls, it might be okay for offline rendering.
  // If useColor is false, we can draw line by line!
  
  if (!useColor) {
    ctx.fillStyle = '#ffffff';
    for (let y = 0; y < grid.height; y++) {
      let line = '';
      for (let x = 0; x < grid.width; x++) {
        line += grid.cells[y * grid.width + x].char;
      }
      ctx.fillText(line, 0, y * lineHeight);
    }
  } else {
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const cell = grid.cells[y * grid.width + x];
        ctx.fillStyle = `rgb(${cell.r},${cell.g},${cell.b})`;
        ctx.fillText(cell.char, x * charWidth, y * lineHeight);
      }
    }
  }
  
  return canvas.toBuffer('image/png');
}
