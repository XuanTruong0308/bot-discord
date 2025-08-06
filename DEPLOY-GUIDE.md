# Discord TA Bot - 24/7 Deployment Guide

## 🚀 **CÁCH FIX PERMISSION VÀ DEPLOY 24/7**

### **Bước 1: Fix Permission (QUAN TRỌNG!)**

**Vấn đề:** Bot không thể manage members có role cao hơn role của bot.

**Giải pháp:**
1. Vào **Server Settings** → **Roles**
2. **Kéo role của bot lên VỊ TRÍ CAO NHẤT** (trên tất cả roles khác)
3. Đảm bảo bot có quyền:
   - ✅ **Manage Nicknames**
   - ✅ **View Channels** 
   - ✅ **Send Messages**

### **Bước 2: Test Permissions**
```bash
node check-permissions.js
```

### **Bước 3: Deploy Local 24/7**

#### **Option A: Sử dụng PM2 (Recommended)**
```bash
# Cài đặt PM2
npm install -g pm2

# Chạy bot với PM2
pm2 start ecosystem.config.js

# Setup khởi động cùng Windows
pm2 startup
pm2 save
```

#### **Option B: Sử dụng Batch File**
Double-click file `start-bot.bat`

### **Bước 4: Commands Quản Lý**
```bash
# Xem trạng thái
pm2 status

# Xem logs real-time
pm2 logs discord-ta-bot

# Restart bot
pm2 restart discord-ta-bot

# Dừng bot
pm2 stop discord-ta-bot

# Xóa bot khỏi PM2
pm2 delete discord-ta-bot
```

---

## 🌐 **DEPLOY LÊN HOSTING MIỄN PHÍ**

### **Option 1: Railway.app (Recommended)**
1. Tạo tài khoản tại [railway.app](https://railway.app)
2. Connect GitHub repository
3. Thêm Environment Variables:
   - `DISCORD_TOKEN`: Token bot của bạn
   - `TARGET_ROLE_ID`: Role ID target
4. Deploy automatically từ GitHub

### **Option 2: Render.com**
1. Tạo tài khoản tại [render.com](https://render.com)
2. Create new Web Service từ GitHub
3. Set Build Command: `npm install`
4. Set Start Command: `node index.js`
5. Thêm Environment Variables

### **Option 3: Heroku (có thể bị charge)**
```bash
# Cài Heroku CLI
heroku login
heroku create your-bot-name
git add .
git commit -m "Deploy bot"
git push heroku main

# Set environment variables
heroku config:set DISCORD_TOKEN=your_token
heroku config:set TARGET_ROLE_ID=your_role_id
```

---

## 🔧 **MONITORING & AUTO-RESTART**

Bot đã được cấu hình với:
- ✅ **Auto-restart** khi crash
- ✅ **Graceful shutdown** khi stop
- ✅ **Memory limit protection**
- ✅ **Error handling & logging**
- ✅ **Rate limit protection**

### **Logs Location:**
- `logs/combined.log` - Tất cả logs
- `logs/out.log` - Output logs  
- `logs/error.log` - Error logs

---

## 🎯 **DISCORD COMMANDS**

Bot hỗ trợ các commands trong Discord:

```
!scan        - Force scan tất cả members (Admin only)
!config      - Xem cấu hình bot (Admin only)  
!permissions - Kiểm tra permissions của bot (Admin only)
```

---

## ⚡ **AUTO FEATURES**

- 🔄 **Auto scan** mỗi 30 giây
- 👋 **Auto tag** members mới join có target role
- 🏷️ **Auto remove tag** khi bị remove target role
- 🛡️ **Auto restart** khi có lỗi
- 📊 **Real-time logging** với timestamp
