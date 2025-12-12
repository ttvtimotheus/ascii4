#!/bin/bash
# Generate sample image
npx tsx examples/generate_sample.ts

# Convert image
npx tsx src/cli.ts image test_input.png --width 80 --output examples/out.txt

echo "Created examples/out.txt"
