module.exports = {
  apps: [
    {
      name: 'genesis-core',
      script: 'npm',
      args: 'run start -- -p 3014',
      cwd: '/www/wwwroot/genesis-core',
      env: {
        NODE_ENV: 'production',
        PORT: 3014,
      },
      instances: 1,
      autorestart: true,
      max_restarts: 10,
      restart_delay: 5000,
    },
  ],
};
