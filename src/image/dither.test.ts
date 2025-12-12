import { describe, it, expect } from 'vitest';
import { applyFloydSteinberg } from './dither';

describe('dither', () => {
  it('propagates error', () => {
    const width = 2;
    const height = 1;
    // [128, 0]
    // Quantize to 0 or 255. 128 -> closest is 255 (if 0.5 rounds up) or 0.
    // Let's assume quantize rounds.
    // 128/255 = 0.501 -> 1 -> 255.
    // Error = 128 - 255 = -127.
    // Neighbor gets error * 7/16.
    
    const buffer = new Float32Array([128, 0]);
    applyFloydSteinberg(buffer, width, height, (val) => {
        return Math.round(val / 255) * 255;
    });
    
    // Pixel 0: 128 -> 255. Error -127.
    // Pixel 1: 0 + (-127 * 7/16) = -55.56.
    
    expect(buffer[0]).toBe(128); // Not modified in place? 
    // Wait, the implementation modifies `luminance` in place?
    // "Modifies the buffer in place." - Let's check implementation.
  });
});
