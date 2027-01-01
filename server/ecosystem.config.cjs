module.exports = {
  apps: [
    {
      name: 'aradhya-hospital-api',
      script: 'server.js',
      cwd: '/var/www/aradhya-hospital-management',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
