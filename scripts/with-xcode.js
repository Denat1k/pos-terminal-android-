#!/usr/bin/env node
const { spawnSync } = require('child_process');
const fs = require('fs');

const xcodeDev = '/Applications/Xcode.app/Contents/Developer';
const env = { ...process.env };

if (process.platform === 'darwin' && fs.existsSync(xcodeDev)) {
  env.DEVELOPER_DIR = xcodeDev;
}

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
  console.error('Usage: node scripts/with-xcode.js <command> [args...]');
  process.exit(1);
}

const result = spawnSync(cmd, args, {
  stdio: 'inherit',
  env,
  shell: process.platform === 'win32',
});

process.exit(result.status ?? 1);
