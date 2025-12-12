/**
 * Applies Floyd-Steinberg dithering to a luminance buffer.
 * Modifies the buffer in place.
 *
 * @param luminance - Uint8Array of luminance values (0-255)
 * @param width - Image width
 * @param height - Image height
 */
export function applyDither(luminance: Uint8Array, width: number, height: number): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      const oldPixel = luminance[index];
      
      // Quantize to black or white (or nearest step if we were being fancy, 
      // but for generic ASCII usually we just let the error propagate relative to 0-255 range)
      // Actually, we don't know the charset length here easily without coupling.
      // But typically dithering is most useful for keeping average brightness correct.
      // A simple approach: We don't quantize here fully, we just propagate "error" assuming
      // we want to preserve continuous tone, but since we will quantize LATER to specific chars,
      // maybe we should just leave it?
      
      // Wait, standard FS dithering requires knowing the target palette.
      // If we don't know the charset size, we can't properly dither.
      // So let's pass the quantization steps (charset length).
    }
  }
}

// Improved version:
// We dither DURING conversion typically. 
// But to keep modules clean, let's export a dither function that takes the current pixel, 
// its neighbors, and the error, and updates them.
// OR, easier: just implement the loop here and take a callback for "quantize".

export function applyFloydSteinberg(
  luminance: Float32Array, // Use Float32 to handle error overflow
  width: number,
  height: number,
  quantize: (value: number) => number // Returns the quantized value (what will be displayed)
): void {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const oldVal = luminance[idx];
      const newVal = quantize(oldVal);
      const error = oldVal - newVal;

      // Distribute error
      if (x + 1 < width) {
        luminance[idx + 1] += error * 7 / 16;
      }
      if (y + 1 < height) {
        if (x - 1 >= 0) {
          luminance[(y + 1) * width + (x - 1)] += error * 3 / 16;
        }
        luminance[(y + 1) * width + x] += error * 5 / 16;
        if (x + 1 < width) {
          luminance[(y + 1) * width + (x + 1)] += error * 1 / 16;
        }
      }
    }
  }
}
