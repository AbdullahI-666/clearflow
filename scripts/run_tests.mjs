import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const venvPy = isWin
  ? path.join(root, 'ai-service', '.venv', 'Scripts', 'python.exe')
  : path.join(root, 'ai-service', '.venv', 'bin', 'python');
const pyCmd = fs.existsSync(venvPy) ? venvPy : (isWin ? 'python' : 'python3');

const steps = [
  { name: 'Server Vitest', cmd: npmCmd, args: ['--prefix', 'server', 'run', 'test'] },
  { name: 'Client Lint (oxlint)', cmd: npmCmd, args: ['--prefix', 'client', 'run', 'lint'] },
  { name: 'AI Service pytest', cmd: pyCmd, args: ['-m', 'pytest', '-v', 'ai-service/tests'] },
];

for (const step of steps) {
  console.log(`\n=== Running ${step.name} ===`);
  const res = spawnSync(step.cmd, step.args, { stdio: 'inherit', shell: isWin });
  if (res.status !== 0) {
    console.error(`\n[FAILED] ${step.name} exited with code ${res.status}`);
    process.exit(res.status || 1);
  }
}

console.log('\n[PASSED] All test suites succeeded.');
