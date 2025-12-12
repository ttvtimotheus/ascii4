import sharp from 'sharp';
import { getCharset, CharsetKey } from './charset';
import { applyFloydSteinberg } from './dither';

export interface AsciiOptions {
  width?: number; // Target width in chars
  charset?: CharsetKey | string;
  invert?: boolean;
  gamma?: number; // > 1 brightens, < 1 darkens
  contrast?: number; // > 1 increases contrast
  dither?: 'none' | 'floyd';
  color?: 'none' | 'ansi16' | 'truecolor';
}

export interface AsciiGrid {
  width: number;
  height: number;
  cells: { char: string; r: number; g: number; b: number }[];
}

// ANSI colors for ansi16 mode (approximate)
const ANSI_COLORS = [
  [0, 0, 0], // Black
  [128, 0, 0], // Red
  [0, 128, 0], // Green
  [128, 128, 0], // Yellow
  [0, 0, 128], // Blue
  [128, 0, 128], // Magenta
  [0, 128, 128], // Cyan
  [192, 192, 192], // White
  [128, 128, 128], // Bright Black
  [255, 0, 0], // Bright Red
  [0, 255, 0], // Bright Green
  [255, 255, 0], // Bright Yellow
  [0, 0, 255], // Bright Blue
  [255, 0, 255], // Bright Magenta
  [0, 255, 255], // Bright Cyan
  [255, 255, 255], // Bright White
];

function getAnsiColorCode(r: number, g: number, b: number): string {
  // Find closest ANSI color
  let minDist = Infinity;
  let idx = 0;
  for (let i = 0; i < ANSI_COLORS.length; i++) {
    const [cr, cg, cb] = ANSI_COLORS[i];
    const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    if (dist < minDist) {
      minDist = dist;
      idx = i;
    }
  }
  
  if (idx < 8) return `\x1b[3${idx}m`;
  return `\x1b[9${idx - 8}m`;
}

function getTrueColorCode(r: number, g: number, b: number): string {
  return `\x1b[38;2;${r};${g};${b}m`;
}

async function processImage(input: string | Buffer, options: AsciiOptions) {
  const width = options.width || 120;
  
  const pipeline = sharp(input);
  const metadata = await pipeline.metadata();
  
  if (!metadata.width || !metadata.height) {
    throw new Error('Could not determine image dimensions');
  }

  const aspectRatio = metadata.width / metadata.height;
  const targetHeight = Math.round(width / aspectRatio / 2);

  const resized = pipeline
    .resize(width, targetHeight, { fit: 'fill' })
    .removeAlpha(); 

  const { data, info } = await resized
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixelCount = info.width * info.height;
  const channels = info.channels;
  
  const luminance = new Float32Array(pixelCount);
  const rgb = new Uint8Array(pixelCount * 3);

  for (let i = 0; i < pixelCount; i++) {
    const r = data[i * channels];
    const g = data[i * channels + 1];
    const b = data[i * channels + 2];
    
    let lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    
    if (options.gamma && options.gamma !== 1.0) {
      lum = 255 * Math.pow(lum / 255, 1 / options.gamma);
    }
    
    if (options.contrast && options.contrast !== 1.0) {
      lum = ((lum / 255 - 0.5) * options.contrast + 0.5) * 255;
      if (lum < 0) lum = 0;
      if (lum > 255) lum = 255;
    }
    
    luminance[i] = lum;
    rgb[i * 3] = r;
    rgb[i * 3 + 1] = g;
    rgb[i * 3 + 2] = b;
  }
  
  return { luminance, rgb, width: info.width, height: info.height };
}

export async function imageToAsciiGrid(input: string | Buffer, options: AsciiOptions): Promise<AsciiGrid> {
  const { luminance, rgb, width, height } = await processImage(input, options);
  const charSetString = getCharset(options.charset || 'standard');
  const chars = options.invert ? charSetString.split('').reverse().join('') : charSetString;
  const shouldDither = options.dither === 'floyd';
  
  if (shouldDither) {
    applyFloydSteinberg(luminance, width, height, (val) => {
      const maxIdx = chars.length - 1;
      const normalized = Math.max(0, Math.min(255, val)) / 255;
      const idx = Math.round(normalized * maxIdx);
      return (idx / maxIdx) * 255;
    });
  }
  
  const cells = [];
  const maxIdx = chars.length - 1;
  
  for (let i = 0; i < luminance.length; i++) {
    let val = luminance[i];
    val = Math.max(0, Math.min(255, val));
    const charIdx = Math.round((val / 255) * maxIdx);
    
    cells.push({
      char: chars[charIdx],
      r: rgb[i * 3],
      g: rgb[i * 3 + 1],
      b: rgb[i * 3 + 2]
    });
  }
  
  return { width, height, cells };
}

export async function imageToAscii(input: string | Buffer, options: AsciiOptions = {}): Promise<string> {
  const grid = await imageToAsciiGrid(input, options);
  const colorMode = options.color || 'none';
  
  let output = '';
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const cell = grid.cells[y * grid.width + x];
      if (colorMode === 'none') {
        output += cell.char;
      } else {
        const colorCode = colorMode === 'ansi16' 
          ? getAnsiColorCode(cell.r, cell.g, cell.b) 
          : getTrueColorCode(cell.r, cell.g, cell.b);
        output += colorCode + cell.char + '\x1b[0m';
      }
    }
    output += '\n';
  }
  return output;
}
