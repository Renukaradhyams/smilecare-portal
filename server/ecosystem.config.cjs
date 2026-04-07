module.exports = {
  apps: [
    {
      name: 'smilecare-api',
      script: 'server.js',
      cwd: '/var/www/smilecare-portal/server',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
