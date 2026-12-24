// PM2 process file — used on the EC2 server:  pm2 start ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'megaprosound',
      script: 'server/server.mjs',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        CANONICAL_HOST: 'www.megaprosound.com',
      },
      out_file: '~/.pm2/logs/megaprosound-out.log',
      error_file: '~/.pm2/logs/megaprosound-error.log',
      time: true,
    },
  ],
};
