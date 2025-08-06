@echo off
echo 🚀 Starting Discord TA Bot...

:: Tạo thư mục logs nếu chưa có
if not exist logs mkdir logs

:: Cài đặt PM2 nếu chưa có
npm list -g pm2 >nul 2>&1
if errorlevel 1 (
    echo 📦 Installing PM2...
    npm install -g pm2
)

:: Dừng bot cũ nếu có
echo 🛑 Stopping existing bot...
pm2 stop discord-ta-bot 2>nul
pm2 delete discord-ta-bot 2>nul

:: Khởi động bot mới
echo ▶️ Starting bot with PM2...
pm2 start ecosystem.config.js

:: Hiển thị trạng thái
echo ✅ Bot started! Use these commands:
echo.
echo 📊 pm2 status           - Check bot status
echo 📋 pm2 logs discord-ta-bot - View real-time logs  
echo 🔄 pm2 restart discord-ta-bot - Restart bot
echo 🛑 pm2 stop discord-ta-bot - Stop bot
echo 🗑️ pm2 delete discord-ta-bot - Remove bot from PM2
echo.
echo 🌐 For 24/7 startup: pm2 startup
echo 💾 Save current apps: pm2 save
echo.

:: Hiển thị logs trong 5 giây
timeout /t 2 /nobreak >nul
pm2 logs discord-ta-bot --lines 10

pause
