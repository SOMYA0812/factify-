import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backendDir = path.join(rootDir, 'backend');
const frontendDir = path.join(rootDir, 'frontend');
const isWindows = process.platform === 'win32';
const npmCommand = isWindows ? 'npm.cmd' : 'npm';
const venvName = process.env.FACTIFY_BACKEND_VENV || 'venv';
const venvDir = path.isAbsolute(venvName) ? venvName : path.join(backendDir, venvName);
const requirementsName = process.env.FACTIFY_BACKEND_REQUIREMENTS || 'requirements.mock.txt';
const requirementsFile = path.isAbsolute(requirementsName) ? requirementsName : path.join(backendDir, requirementsName);
const installStampFile = path.join(venvDir, '.requirements.hash');
const runnerDir = path.join(rootDir, '.dev-runner');
const children = [];
let shuttingDown = false;

function commandWorks(command, args = []) {
  const result = spawnSync(command, args, { stdio: 'ignore', timeout: 3000, shell: false });
  return result.status === 0;
}

function detectPythonLauncher() {
  if (process.env.FACTIFY_PYTHON) return { command: process.env.FACTIFY_PYTHON, args: [] };
  if (process.env.PYTHON) return { command: process.env.PYTHON, args: [] };
  if (isWindows && commandWorks('py', ['-3', '--version'])) return { command: 'py', args: ['-3'] };
  return { command: isWindows ? 'python' : 'python3', args: [] };
}

const pythonLauncher = detectPythonLauncher();

function resolveVenvPython() {
  const candidates = [
    path.join(venvDir, 'Scripts', 'python.exe'),
    path.join(venvDir, 'Scripts', 'python'),
    path.join(venvDir, 'bin', 'python.exe'),
    path.join(venvDir, 'bin', 'python'),
  ];
  return candidates.find(candidate => fs.existsSync(candidate)) || null;
}

function runStep(label, command, args, cwd) {
  console.log(`\n[setup] ${label}`);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: false });
  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function streamWithPrefix(prefix, stream, target) {
  stream.on('data', chunk => {
    const text = chunk.toString();
    for (const line of text.split(/\r?\n/)) {
      if (line.trim()) target.write(`[${prefix}] ${line}\n`);
    }
  });
}

function quoteCmdArg(value) {
  const text = String(value);
  if (/^[A-Za-z0-9._:/\\-]+$/.test(text)) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

function commandLine(command, args) {
  const exe = /[\s]/.test(command) ? quoteCmdArg(command) : command;
  return [exe, ...args.map(quoteCmdArg)].join(' ');
}

function startProcess(prefix, command, args, cwd) {
  let spawnCommand = command;
  let spawnArgs = args;
  let useShell = false;
  if (isWindows) {
    fs.mkdirSync(runnerDir, { recursive: true });
    const wrapper = path.join(runnerDir, `${prefix}.cmd`);
    fs.writeFileSync(wrapper, `@echo off\r\ncd /d ${quoteCmdArg(cwd)}\r\n${commandLine(command, args)}\r\n`);
    spawnCommand = quoteCmdArg(wrapper);
    spawnArgs = [];
    useShell = true;
  }
  const child = spawn(spawnCommand, spawnArgs, {
    cwd,
    env: { ...process.env, FORCE_COLOR: '1' },
    shell: useShell,
    windowsHide: true,
  });
  children.push(child);
  streamWithPrefix(prefix, child.stdout, process.stdout);
  streamWithPrefix(prefix, child.stderr, process.stderr);
  child.on('exit', code => {
    if (!shuttingDown && code !== 0) {
      console.error(`[${prefix}] exited with code ${code}`);
      stopAll(code || 1);
    }
  });
  return child;
}

function hashRequirements(filePath, seen = new Set()) {
  const resolved = path.resolve(filePath);
  if (seen.has(resolved)) return '';
  seen.add(resolved);
  const content = fs.readFileSync(resolved, 'utf8');
  const includeHashes = content
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line.startsWith('-r ') || line.startsWith('--requirement '))
    .map(line => line.replace(/^(-r|--requirement)\s+/, '').trim())
    .map(include => hashRequirements(path.resolve(path.dirname(resolved), include), seen))
    .join('\n');
  return crypto.createHash('sha256').update(`${resolved}\n${content}\n${includeHashes}`).digest('hex');
}

function removeBrokenVenv() {
  if (fs.existsSync(venvDir) && !resolveVenvPython()) {
    console.log('\n[setup] Remove incomplete backend virtual environment');
    fs.rmSync(venvDir, { recursive: true, force: true });
  }
}

function backendDependenciesAreCurrent() {
  if (!fs.existsSync(installStampFile)) return false;
  return fs.readFileSync(installStampFile, 'utf8').trim() === `${requirementsFile}:${hashRequirements(requirementsFile)}`;
}

function canUsePort(port) {
  return new Promise(resolve => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, '127.0.0.1');
  });
}

async function findFreePort(startPort) {
  for (let port = startPort; port < startPort + 20; port += 1) {
    if (await canUsePort(port)) return port;
  }
  throw new Error(`Could not find a free frontend port from ${startPort} to ${startPort + 19}.`);
}

function stopAll(code = 0) {
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  setTimeout(() => process.exit(code), 250);
}

process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));

removeBrokenVenv();

let venvPython = resolveVenvPython();

if (!venvPython) {
  runStep('Create backend virtual environment', pythonLauncher.command, [...pythonLauncher.args, '-m', 'venv', venvDir], backendDir);
  venvPython = resolveVenvPython();
  if (!venvPython) {
    console.error('[setup] Could not find Python inside backend/venv after creation.');
    process.exit(1);
  }
}

if (!backendDependenciesAreCurrent()) {
  runStep('Install backend dependencies', venvPython, ['-m', 'pip', 'install', '-r', requirementsFile], backendDir);
  fs.writeFileSync(installStampFile, `${requirementsFile}:${hashRequirements(requirementsFile)}`);
}

if (!fs.existsSync(path.join(frontendDir, 'node_modules'))) {
  runStep('Install frontend dependencies', npmCommand, ['install'], frontendDir);
}

const frontendPort = await findFreePort(5173);

console.log('\nFactify dev stack starting');
console.log('Backend:  http://localhost:8000');
console.log('API docs: http://localhost:8000/docs');
console.log(`Frontend: http://localhost:${frontendPort}`);
console.log(`Backend requirements: ${path.relative(backendDir, requirementsFile)}`);
console.log(`Backend venv: ${path.relative(backendDir, venvDir)}`);
console.log(`Python launcher: ${[pythonLauncher.command, ...pythonLauncher.args].join(' ')}`);
console.log('Press Ctrl+C to stop both servers.\n');

startProcess('api', venvPython, ['-m', 'app.main'], backendDir);
startProcess('web', npmCommand, ['run', 'dev', '--', '--host', '127.0.0.1', '--port', String(frontendPort)], frontendDir);
