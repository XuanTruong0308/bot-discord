module.exports = {
    apps: [{
        name: 'discord-ta-bot',
        script: 'index.js',
        // Restart cấu hình
        watch: false,
        autorestart: true,
        max_restarts: 10,
        min_uptime: '10s',
        restart_delay: 5000,
        
        // Environment
        env: {
            NODE_ENV: 'production'
        },
        
        // Log cấu hình
        log_file: './logs/combined.log',
        out_file: './logs/out.log',
        error_file: './logs/error.log',
        log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
        
        // Memory và CPU limits
        max_memory_restart: '300M',
        
        // Restart strategies
        exp_backoff_restart_delay: 100,
        
        // Instance cấu hình (chỉ chạy 1 instance)
        instances: 1,
        exec_mode: 'fork'
    }]
};
