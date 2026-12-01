import { cpSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const outputDirectory = path.resolve(process.env.BUILD_DIST_DIR || 'dist');
const sourceDirectory = path.resolve('src');

// Replace only the generated src subtree; leave unrelated dist contents intact.
rmSync(path.join(outputDirectory, 'src'), { recursive: true, force: true });
mkdirSync(outputDirectory, { recursive: true });
cpSync(sourceDirectory, path.join(outputDirectory, 'src'), { recursive: true });
