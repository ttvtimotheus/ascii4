import sharp from 'sharp';

sharp({
  create: {
    width: 200,
    height: 200,
    channels: 3,
    background: { r: 255, g: 0, b: 0 }
  }
})
.png()
.toFile('test_input.png')
.then(() => console.log('Created test_input.png'));
