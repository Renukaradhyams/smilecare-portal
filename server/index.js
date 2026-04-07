// Disabled entrypoint to avoid multi-server production conflicts.
// Use root `server.js` which starts `server/server.js`.

if (require.main === module) {
  console.error('server/index.js is disabled. Start the app with root server.js');
  process.exit(1);
}

module.exports = {};
