#!/usr/bin/env node
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import path from 'path';
import fs from 'fs-extra';
import { imageToAscii, imageToAsciiGrid } from './image/imageToAscii';
import { extractFrames } from './video/extractFrames'; 
import { playAscii } from './video/asciiPlayer'; 
import { renderVideo } from './video/renderVideo'; 
import { renderGridToBuffer } from './image/renderer';
import sharp from 'sharp';

const parser = yargs(hideBin(process.argv))
  .command('image <input>', 'Convert image to ASCII', (yargs) => {
    return yargs
      .positional('input', { describe: 'Input image file', type: 'string', demandOption: true })
      .option('width', { type: 'number', default: 120, describe: 'Output width in characters' })
      .option('charset', { type: 'string', default: 'standard', describe: 'Charset preset or custom string' })
      .option('invert', { type: 'boolean', default: false, describe: 'Invert charset' })
      .option('gamma', { type: 'number', default: 1.0, describe: 'Gamma correction' })
      .option('contrast', { type: 'number', default: 1.0, describe: 'Contrast adjustment' })
      .option('dither', { choices: ['none', 'floyd'] as const, default: 'none', describe: 'Dithering algorithm' })
      .option('color', { choices: ['none', 'ansi16', 'truecolor'] as const, default: 'none', describe: 'Color mode' })
      .option('output', { type: 'string', describe: 'Output file path' });
  }, async (argv) => {
    try {
      const isImageOutput = argv.output && /\.(png|jpg|jpeg)$/i.test(argv.output);

      if (isImageOutput) {
        const grid = await imageToAsciiGrid(argv.input, {
          width: argv.width,
          charset: argv.charset,
          invert: argv.invert,
          gamma: argv.gamma,
          contrast: argv.contrast,
          dither: argv.dither as 'none' | 'floyd',
          color: argv.color as 'none' | 'ansi16' | 'truecolor',
        });

        // Use color if explicitly requested OR if outputting to image (defaulting to white on black is handled in renderer if no color, but usually we want color if mode is truecolor/ansi16. If mode is none, it is BW).
        const useColor = argv.color !== 'none';
        const buffer = renderGridToBuffer(grid, useColor);

        await fs.ensureDir(path.dirname(argv.output!));
        
        const ext = path.extname(argv.output!).toLowerCase();
        if (ext === '.jpg' || ext === '.jpeg') {
          await sharp(buffer).jpeg().toFile(argv.output!);
        } else {
          await fs.writeFile(argv.output!, buffer);
        }
        console.log(`Saved image to ${argv.output}`);

      } else {
        const output = await imageToAscii(argv.input, {
          width: argv.width,
          charset: argv.charset,
          invert: argv.invert,
          gamma: argv.gamma,
          contrast: argv.contrast,
          dither: argv.dither as 'none' | 'floyd',
          color: argv.color as 'none' | 'ansi16' | 'truecolor',
        });

        if (argv.output) {
          await fs.ensureDir(path.dirname(argv.output));
          await fs.writeFile(argv.output, output);
          console.log(`Saved to ${argv.output}`);
        } else {
          console.log(output);
        }
      }
    } catch (err: any) {
      console.error('Error:', err.message);
      process.exit(1);
    }
  })
  .command('video <input>', 'Convert video to ASCII', (yargs) => {
    return yargs
      .positional('input', { describe: 'Input video file', type: 'string', demandOption: true })
      .option('mode', { choices: ['play', 'render'], demandOption: true, describe: 'Operation mode' })
      .option('width', { type: 'number', default: 120 })
      .option('fps', { type: 'number', default: 12 })
      .option('audio', { choices: ['keep', 'drop'], default: 'drop' })
      .option('color', { choices: ['none', 'ansi16', 'truecolor'], default: 'none' })
      .option('output', { type: 'string', describe: 'Output mp4 file (for render mode)' });
  }, async (argv) => {
    // Video logic stub
    console.log(`Video command not fully implemented yet.`);
    console.log(`Input: ${argv.input}, Mode: ${argv.mode}`);
    
    // We will call video functions here later
    try {
        if (argv.mode === 'play') {
            await playAscii(argv.input, {
                width: argv.width,
                fps: argv.fps,
                color: argv.color as 'none' | 'ansi16' | 'truecolor'
            });
        } else if (argv.mode === 'render') {
             if (!argv.output) {
                 throw new Error('Output path is required for render mode');
             }
             await renderVideo(argv.input, argv.output, {
                 width: argv.width,
                 fps: argv.fps,
                 audio: argv.audio === 'keep',
                 color: argv.color as 'none' | 'ansi16' | 'truecolor'
             });
        }
    } catch (err: any) {
        console.error('Error:', err.message);
        process.exit(1);
    }
  })
  .demandCommand()
  .help();

parser.parse();
