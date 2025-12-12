export const CHARSETS = {
  // Standard ASCII gradient (dark to light)
  standard: '@%#*+=-:. ',
  // Dense for more detail
  dense: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
  // Block characters
  blocks: '█▓▒░ ',
  // Minimal for high contrast
  minimal: '#. ',
} as const;

export type CharsetKey = keyof typeof CHARSETS;

export function getCharset(name: string): string {
  if (name in CHARSETS) {
    return CHARSETS[name as CharsetKey];
  }
  // If not a preset, assume it's a custom charset string
  return name;
}
