import { describe, it, expect } from 'vitest';
import { imageToAscii } from './imageToAscii';
import sharp from 'sharp';

describe('imageToAscii', () => {
  it('converts a simple black image to ASCII', async () => {
    // Create a 100x100 black image
    const buffer = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 0, g: 0, b: 0 }
      }
    })
    .png()
    .toBuffer();

    const output = await imageToAscii(buffer, {
      width: 10,
      charset: 'standard'
    });
    
    // Expect output to contain mostly dark chars (standard charset starts with @ which is dark, wait. 
    // Standard is '@%#*+=-:. '. @ is darkest (index 0).
    // Luminance 0 -> Index 0.
    // So it should be all '@'.
    
    expect(output).toContain('@');
    expect(output.length).toBeGreaterThan(0);
  });

  it('converts a white image', async () => {
    const buffer = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 255, g: 255, b: 255 }
      }
    })
    .png()
    .toBuffer();

    const output = await imageToAscii(buffer, {
      width: 10,
      charset: 'standard'
    });
    
    // Luminance 255 -> Index Max.
    // Standard ends with ' '.
    expect(output).toContain(' ');
  });

  it('respects width option', async () => {
    const buffer = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: { r: 128, g: 128, b: 128 }
      }
    })
    .png()
    .toBuffer();

    const output = await imageToAscii(buffer, { width: 10 });
    const lines = output.trim().split('\n');
    // Width 10 means 10 chars per line.
    // But depending on how we handle newlines/colors, checking line length is tricky if ANSI codes are involved.
    // Here color is none.
    expect(lines[0].length).toBe(10);
  });
});
