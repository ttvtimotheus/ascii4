import fs from 'fs-extra';
import path from 'path';
import os from 'os';

export async function createTempDir(prefix: string): Promise<string> {
  const tmpDir = os.tmpdir();
  const dir = await fs.mkdtemp(path.join(tmpDir, prefix));
  return dir;
}

export async function removeDir(dir: string): Promise<void> {
  try {
    await fs.remove(dir);
  } catch (e) {
    // ignore
  }
}
