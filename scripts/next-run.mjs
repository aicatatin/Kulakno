import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');

const rawArgs = process.argv.slice(2);
const subcommand = rawArgs[0] === 'start' ? 'start' : 'dev';
const cliArgs = rawArgs[0] === 'dev' || rawArgs[0] === 'start' ? rawArgs.slice(1) : rawArgs;

let port = process.env.PORT || '3000';
let hostname = '0.0.0.0';
const passthroughArgs = [];

for (let i = 0; i < cliArgs.length; i += 1) {
  const arg = cliArgs[i];

  if (arg === '--host') {
    const nextArg = cliArgs[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      hostname = nextArg;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--host=')) {
    const val = arg.slice('--host='.length).trim();
    if (val) hostname = val;
    continue;
  }

  if (arg === '-H' || arg === '--hostname') {
    const nextArg = cliArgs[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      hostname = nextArg;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--hostname=')) {
    const val = arg.slice('--hostname='.length).trim();
    if (val) hostname = val;
    continue;
  }

  if (arg === '-p' || arg === '--port') {
    const nextArg = cliArgs[i + 1];
    if (nextArg && !nextArg.startsWith('-')) {
      port = nextArg;
      i += 1;
    }
    continue;
  }

  if (arg.startsWith('--port=')) {
    const val = arg.slice('--port='.length).trim();
    if (val) port = val;
    continue;
  }

  passthroughArgs.push(arg);
}

const child = spawn(
  process.execPath,
  [nextBin, subcommand, '-p', port, '-H', hostname, ...passthroughArgs],
  {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  }
);

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal);
    }
  });
}

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
