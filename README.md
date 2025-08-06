# Discord TA Bot

Bot Discord tự động thêm tag [TA] vào nickname của các members có role cụ thể.

## Tính năng

- 🔍 Tự động quét tất cả members trong server
- 🏷️ Thêm tag [TA] vào nickname của members có role target
- ⏰ Quét định kỳ mỗi 30 giây
- 🔄 Tự động xử lý khi có member mới hoặc role thay đổi
- 🛡️ Xử lý lỗi và auto-restart
- 📋 Commands quản lý cho admin

## Cài đặt

1. Clone repository hoặc tạo folder mới
2. Cài đặt dependencies:
```bash
npm install
```

3. Tạo file `.env` và điền thông tin:
```
DISCORD_TOKEN=your_bot_token_here
TARGET_ROLE_ID=your_role_id_here
```

4. Chạy bot:
```bash
npm start
```

## Cấu hình

Trong file `index.js`, bạn có thể thay đổi:
- `TAG_PREFIX`: Tag muốn thêm (mặc định: `[TA]`)
- `CHECK_INTERVAL`: Thời gian quét (mặc định: 30 giây)

## Commands

- `!scan` - Force scan tất cả members (chỉ admin)
- `!config` - Xem cấu hình bot (chỉ admin)

## Hosting miễn phí

### 1. Railway (Recommended)
- Đăng ký tại: https://railway.app
- Connect GitHub repository
- Thêm environment variables
- Deploy tự động

### 2. Render
- Đăng ký tại: https://render.com
- Create new Web Service
- Connect repository
- Thêm environment variables

### 3. Heroku
- Đăng ký tại: https://heroku.com
- Install Heroku CLI
- Deploy bằng Git

## Lấy Role ID

1. Bật Developer Mode trong Discord
2. Right-click vào role → Copy ID
3. Paste vào file `.env`

## Troubleshooting

- Bot cần quyền "Manage Nicknames"
- Đảm bảo bot role cao hơn target role
- Kiểm tra logs để debug

## License

MIT
