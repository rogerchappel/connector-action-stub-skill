import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalDist = path.resolve('dist');
const fixtureRoot = mkdtempSync(path.join(os.tmpdir(), 'connector-action-build-smoke-'));
const isolatedDist = path.join(fixtureRoot, 'dist');

try {
  mkdirSync(isolatedDist, { recursive: true });
  writeFileSync(path.join(isolatedDist, 'preserve-me.txt'), 'existing user data\n');

  for (let run = 1; run <= 2; run += 1) {
    const result = spawnSync('npm', ['run', 'build'], {
      encoding: 'utf8',
      stdio: 'inherit',
      env: { ...process.env, BUILD_DIST_DIR: isolatedDist },
    });
    if (result.status !== 0) {
      console.error(`Build smoke failed on run ${run}`);
      process.exitCode = result.status ?? 1;
      break;
    }
  }

  if (process.exitCode !== 1) {
    function listFiles(directory, prefix = '') {
      return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const relativePath = path.join(prefix, entry.name);
        return entry.isDirectory()
          ? listFiles(path.join(directory, entry.name), relativePath)
          : [relativePath];
      });
    }

    const files = listFiles(isolatedDist).sort();
    const expected = ['preserve-me.txt', 'src/cli.js', 'src/index.js'];
    if (JSON.stringify(files) !== JSON.stringify(expected)) {
      console.error(`Build smoke expected ${expected.join(', ')}; found ${files.join(', ') || '<none>'}`);
      process.exitCode = 1;
    } else {
      console.log(`Build smoke ok after consecutive builds; preserved sentinel and generated ${files.slice(1).join(', ')}`);
    }
  }
} finally {
  rmSync(fixtureRoot, { recursive: true, force: true });
}
