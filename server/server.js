// Disabled entrypoint to avoid multi-server production conflicts.
// Use root `server.js` which now contains the only Express app + listener.

if (require.main === module) {
  console.error('server/server.js is disabled. Start the app with root server.js');
  process.exit(1);
}

module.exports = {};
