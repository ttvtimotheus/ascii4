# ascii4

A CLI tool to convert images and videos to ASCII art.

## Features

- **Images**: Convert jpg, png, webp to ASCII text.
- **Videos**: 
  - **Play**: Play video as ASCII in terminal in real-time.
  - **Render**: Render video frames to ASCII images and encode to MP4.
- **Customization**: Width, charset, color (ANSI/Truecolor), dithering, gamma, contrast.

## Installation

1. Ensure **ffmpeg** is installed and in your PATH.
   - macOS: `brew install ffmpeg`
   - Windows: `winget install ffmpeg` or download from website.
   - Linux: `sudo apt install ffmpeg`

2. Clone and install:
   ```bash
   git clone <repo>
   cd ascii4
   npm install
   ```

3. Build (optional, or use tsx):
   ```bash
   npm run build
   # Link globally
   npm link
   ```

## Usage

Run via `npx tsx src/cli.ts` or `ascii4` if linked.

### Images

```bash
ascii4 image input.jpg --width 100 --output out.txt
```

Options:
- `--width`: Output width (default 120).
- `--charset`: standard, dense, blocks, minimal (default standard).
- `--invert`: Invert colors.
- `--color`: none, ansi16, truecolor.
- `--dither`: none, floyd.
- `--gamma`, `--contrast`: Adjust image.

### Videos

**Play in Terminal:**
```bash
ascii4 video input.mp4 --mode play --width 100 --fps 12 --color ansi16
```
Controls: `p`/`space` to pause/play, `q` to quit.

**Render to MP4:**
```bash
ascii4 video input.mp4 --mode render --output output.mp4 --width 120 --audio keep
```

## Examples

1. **Simple Image:**
   ```bash
   ascii4 image photo.jpg --width 80 --output art.txt
   ```

2. **Colored Matrix Style:**
   ```bash
   ascii4 image photo.jpg --color truecolor --charset "01" --output matrix.txt
   ```

3. **Render Video:**
   ```bash
   ascii4 video clip.mp4 --mode render --output ascii_clip.mp4 --width 160 --audio keep
   ```

## Troubleshooting

- **ffmpeg not found**: Install ffmpeg.
- **Canvas errors**: Ensure build tools are installed for `@napi-rs/canvas` (usually prebuilt binaries work).
- **Performance**: Terminal player performance depends on terminal emulator speed. Use `Alacritty` or `iTerm2` GPU rendering for best results.

## Development

- `npm test`: Run tests (Vitest).
- `npm run build`: Compile TS to JS.
