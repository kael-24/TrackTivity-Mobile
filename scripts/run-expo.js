const { spawn } = require('node:child_process');
const path = require('node:path');

const executable = process.execPath;
const args = [path.join(process.cwd(), 'node_modules', 'expo', 'bin', 'cli'), ...process.argv.slice(2)];

const child = spawn(executable, args, {
  env: {
    ...process.env,
    EXPO_NO_TELEMETRY: '1',
    EXPO_HOME: path.join(process.cwd(), '.expo-home')
  },
  stdio: 'inherit'
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
