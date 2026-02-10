#!/usr/bin/env node
/**
 * Startup script for cPanel Node.js Application Manager
 * This wraps npm start and handles process signals gracefully
 */

const { spawn } = require('child_process');
const path = require('path');

// Ensure we're in the right directory
process.chdir(__dirname);

console.log('Starting Weclearn Next.js application...');
console.log('Working directory:', __dirname);
console.log('Node version:', process.version);
console.log('Environment:', process.env.NODE_ENV || 'development');

// Start the Next.js application via npm start
const app = spawn('npm', ['start'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    NODE_ENV: 'production',
  },
});

// Handle errors
app.on('error', (err) => {
  console.error('❌ Failed to start application:', err.message);
  process.exit(1);
});

// Handle exit
app.on('exit', (code, signal) => {
  console.log(`Application exited with code ${code} and signal ${signal}`);
  process.exit(code || 1);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n✓ SIGTERM received, shutting down gracefully...');
  app.kill('SIGTERM');
  
  // Force exit after timeout
  setTimeout(() => {
    console.error('Force killing application...');
    app.kill('SIGKILL');
    process.exit(0);
  }, 10000);
});

process.on('SIGINT', () => {
  console.log('\n✓ SIGINT received, shutting down gracefully...');
  app.kill('SIGINT');
  process.exit(0);
});
