const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

const root = path.join(__dirname, '..');
const children = [];

function portResponds(port) {
  return new Promise(resolve => {
    const request = http.get(
      { hostname: 'localhost', port, path: port === 5000 ? '/api/health' : '/', timeout: 1500 },
      response => {
        response.resume();
        resolve(response.statusCode >= 200 && response.statusCode < 500);
      }
    );
    request.on('timeout', () => {
      request.destroy();
      resolve(false);
    });
    request.on('error', () => resolve(false));
  });
}

function start(name, cwd, command, args) {
  const child = spawn(command, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
    shell: false
  });

  children.push(child);
  child.on('exit', (code, signal) => {
    if (!signal && code !== 0) {
      console.error(`${name} exited with code ${code}`);
    }
  });
}

async function startApplication() {
  const [backendRunning, frontendRunning] = await Promise.all([
    portResponds(5000),
    portResponds(5173)
  ]);

  if (backendRunning) {
    console.log('Backend already running: http://localhost:5000');
  } else {
    console.log('Starting backend: http://localhost:5000');
    start('Backend', path.join(root, 'backend'), process.execPath, ['server.js']);
  }

  if (frontendRunning) {
    console.log('Frontend already running: http://localhost:5173');
  } else {
    console.log('Starting frontend: http://localhost:5173');
    start(
      'Frontend',
      path.join(root, 'frontend'),
      process.execPath,
      ['node_modules/vite/bin/vite.js', '--port', '5173']
    );
  }
}

startApplication().catch(error => {
  console.error(`Failed to start application: ${error.message}`);
  process.exit(1);
});

function shutdown(signal) {
  for (const child of children) {
    if (!child.killed) child.kill(signal);
  }
  setTimeout(() => process.exit(0), 250).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
