const { Client, GatewayIntentBits, Events } = require('discord.js');
require('dotenv').config();

// Tạo client với các intents cần thiết
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// Cấu hình
const CONFIG = {
    TARGET_ROLE_ID: process.env.TARGET_ROLE_ID || 'YOUR_ROLE_ID_HERE', // Thay bằng Role ID của bạn
    TAG_PREFIX: '[TA]',
    CHECK_INTERVAL: 30000, // Kiểm tra mỗi 30 giây
    MAX_RETRIES: 3
};

// Biến để theo dõi trạng thái
let isProcessing = false;
let processCount = 0;

// Hàm log với timestamp
function log(message) {
    console.log(`[${new Date().toISOString()}] ${message}`);
}

// Hàm kiểm tra và cập nhật nickname
async function updateMemberNickname(member) {
    try {
        // Kiểm tra nếu member có role target
        if (!member.roles.cache.has(CONFIG.TARGET_ROLE_ID)) {
            return false;
        }

        // Ưu tiên lấy nickname server trước, sau đó display name, cuối cùng mới username
        let preferredName;
        if (member.nickname) {
            // Nếu có nickname trong server, ưu tiên dùng nickname
            preferredName = member.nickname;
        } else if (member.user.displayName) {
            // Nếu không có nickname server, dùng display name global
            preferredName = member.user.displayName;
        } else if (member.user.globalName) {
            // Nếu không có display name, dùng global name
            preferredName = member.user.globalName;
        } else {
            // Cuối cùng mới dùng username
            preferredName = member.user.username;
        }
        
        const currentNickname = member.nickname || preferredName;
        
        // Kiểm tra nếu đã có tag [TA]
        if (currentNickname.startsWith(CONFIG.TAG_PREFIX)) {
            return false;
        }

        // Kiểm tra quyền trước khi thực hiện
        if (!member.manageable) {
            log(`⚠️ Cannot manage ${member.user.username}: Bot role must be higher than member's highest role`);
            return false;
        }

        // Tạo nickname mới với tên ưu tiên
        const newNickname = `${CONFIG.TAG_PREFIX} ${preferredName}`;
        
        // Kiểm tra độ dài nickname (Discord limit là 32 ký tự)
        if (newNickname.length > 32) {
            const maxLength = 32 - CONFIG.TAG_PREFIX.length - 1;
            const trimmedName = preferredName.substring(0, maxLength);
            const finalNickname = `${CONFIG.TAG_PREFIX} ${trimmedName}`;
            await member.setNickname(finalNickname);
            log(`✅ Updated ${member.user.username} (${preferredName}) -> ${finalNickname} (trimmed)`);
        } else {
            await member.setNickname(newNickname);
            log(`✅ Updated ${member.user.username} (${preferredName}) -> ${newNickname}`);
        }
        
        return true;
    } catch (error) {
        if (error.message.includes('Missing Permissions')) {
            log(`❌ ${member.user.username}: Missing Permissions - Bot needs 'Manage Nicknames' permission`);
        } else {
            log(`❌ Error updating ${member.user.username}: ${error.message}`);
        }
        return false;
    }
}

// Hàm quét tất cả members
async function scanAllMembers(guild) {
    if (isProcessing) {
        log('⏳ Already processing, skipping...');
        return;
    }

    isProcessing = true;
    processCount++;
    
    try {
        log(`🔍 Starting scan #${processCount} for guild: ${guild.name}`);
        
        // Fetch tất cả members
        await guild.members.fetch();
        const members = guild.members.cache;
        
        log(`📊 Found ${members.size} members to check`);
        
        let updatedCount = 0;
        let errorCount = 0;
        
        // Xử lý từng member với delay để tránh rate limit
        for (const [memberID, member] of members) {
            try {
                // Bỏ qua bot users
                if (member.user.bot) continue;
                
                const updated = await updateMemberNickname(member);
                if (updated) updatedCount++;
                
                // Delay nhỏ để tránh rate limit
                await new Promise(resolve => setTimeout(resolve, 100));
                
            } catch (error) {
                errorCount++;
                log(`❌ Error processing member ${member.user.username}: ${error.message}`);
            }
        }
        
        log(`✨ Scan #${processCount} completed: ${updatedCount} updated, ${errorCount} errors`);
        
    } catch (error) {
        log(`💥 Fatal error during scan: ${error.message}`);
    } finally {
        isProcessing = false;
    }
}

// Hàm xử lý khi có member mới hoặc role thay đổi
async function handleMemberUpdate(oldMember, newMember) {
    try {
        // Kiểm tra nếu role thay đổi
        const oldRoles = oldMember.roles.cache;
        const newRoles = newMember.roles.cache;
        
        const hasTargetRole = newRoles.has(CONFIG.TARGET_ROLE_ID);
        const hadTargetRole = oldRoles.has(CONFIG.TARGET_ROLE_ID);
        
        // Nếu vừa được thêm role target
        if (hasTargetRole && !hadTargetRole) {
            log(`🎯 Member ${newMember.user.username} got target role`);
            await updateMemberNickname(newMember);
        }
        // Nếu vừa bị xóa role target
        else if (!hasTargetRole && hadTargetRole) {
            const currentNickname = newMember.nickname || newMember.user.username;
            if (currentNickname.startsWith(CONFIG.TAG_PREFIX)) {
                const originalName = currentNickname.replace(CONFIG.TAG_PREFIX, '').trim();
                await newMember.setNickname(originalName);
                log(`🔄 Removed tag from ${newMember.user.username} -> ${originalName}`);
            }
        }
    } catch (error) {
        log(`❌ Error handling member update: ${error.message}`);
    }
}

// Event handlers
client.once(Events.ClientReady, async (readyClient) => {
    log(`🚀 Bot logged in as ${readyClient.user.tag}`);
    log(`📋 Target Role ID: ${CONFIG.TARGET_ROLE_ID}`);
    log(`🏷️ Tag Prefix: ${CONFIG.TAG_PREFIX}`);
    
    // Quét ngay khi khởi động
    const guilds = client.guilds.cache;
    for (const [guildID, guild] of guilds) {
        await scanAllMembers(guild);
    }
    
    // Thiết lập interval để quét định kỳ
    setInterval(async () => {
        const guilds = client.guilds.cache;
        for (const [guildID, guild] of guilds) {
            await scanAllMembers(guild);
        }
    }, CONFIG.CHECK_INTERVAL);
    
    log(`⏰ Scheduled scanning every ${CONFIG.CHECK_INTERVAL / 1000} seconds`);
});

// Xử lý khi có member mới join
client.on(Events.GuildMemberAdd, async (member) => {
    log(`👋 New member joined: ${member.user.username}`);
    await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s for roles to be assigned
    await updateMemberNickname(member);
});

// Xử lý khi member update (role thay đổi)
client.on(Events.GuildMemberUpdate, handleMemberUpdate);

// Xử lý lỗi
client.on(Events.Error, (error) => {
    log(`💥 Discord client error: ${error.message}`);
});

// Xử lý khi disconnect
client.on(Events.Disconnect, () => {
    log('🔌 Bot disconnected');
});

// Xử lý khi reconnect
client.on(Events.Reconnecting, () => {
    log('🔄 Bot reconnecting...');
});

// Hàm fix tên từ username thành display name/biệt danh  
async function fixUsernameToDisplayName(guild) {
    log('🔧 Starting fix from username to display name...');
    
    await guild.members.fetch();
    const members = guild.members.cache.filter(m => 
        !m.user.bot && 
        m.roles.cache.has(CONFIG.TARGET_ROLE_ID) &&
        m.nickname && 
        m.nickname.startsWith(CONFIG.TAG_PREFIX)
    );
    
    let fixedCount = 0;
    
    for (const [memberID, member] of members) {
        try {
            const currentNickname = member.nickname;
            const usernameInNickname = currentNickname.replace(CONFIG.TAG_PREFIX, '').trim();
            
            // Lấy tên ưu tiên (biệt danh gốc hoặc display name)
            let preferredName;
            
            // Kiểm tra xem nickname hiện tại có phải là username không
            if (usernameInNickname === member.user.username) {
                // Nếu đúng là username, thì thay bằng display name
                if (member.user.displayName && member.user.displayName !== member.user.username) {
                    preferredName = member.user.displayName;
                } else if (member.user.globalName && member.user.globalName !== member.user.username) {
                    preferredName = member.user.globalName;
                } else {
                    // Không có display name khác username, giữ nguyên
                    continue;
                }
                
                const newNickname = `${CONFIG.TAG_PREFIX} ${preferredName}`;
                
                // Kiểm tra độ dài
                if (newNickname.length > 32) {
                    const maxLength = 32 - CONFIG.TAG_PREFIX.length - 1;
                    const trimmedName = preferredName.substring(0, maxLength);
                    const finalNickname = `${CONFIG.TAG_PREFIX} ${trimmedName}`;
                    await member.setNickname(finalNickname);
                    log(`🔧 Fixed ${member.user.username}: ${currentNickname} -> ${finalNickname} (trimmed)`);
                } else {
                    await member.setNickname(newNickname);
                    log(`🔧 Fixed ${member.user.username}: ${currentNickname} -> ${newNickname}`);
                }
                
                fixedCount++;
                
                // Delay để tránh rate limit
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
        } catch (error) {
            log(`❌ Error fixing ${member.user.username}: ${error.message}`);
        }
    }
    
    log(`✅ Fixed ${fixedCount} members from username to display name`);
    return fixedCount;
}

// Hàm kiểm tra những tên nào cần fix
async function checkNamesNeedFix(message) {
    const guild = message.guild;
    await guild.members.fetch();
    
    const members = guild.members.cache.filter(m => 
        !m.user.bot && 
        m.roles.cache.has(CONFIG.TARGET_ROLE_ID) &&
        m.nickname && 
        m.nickname.startsWith(CONFIG.TAG_PREFIX)
    );
    
    let needFixList = [];
    
    for (const [memberID, member] of members) {
        const currentNickname = member.nickname;
        const usernameInNickname = currentNickname.replace(CONFIG.TAG_PREFIX, '').trim();
        
        // Kiểm tra xem nickname hiện tại có phải là username không
        if (usernameInNickname === member.user.username) {
            const displayName = member.user.displayName || member.user.globalName;
            if (displayName && displayName !== member.user.username) {
                needFixList.push({
                    username: member.user.username,
                    current: currentNickname,
                    suggested: `${CONFIG.TAG_PREFIX} ${displayName}`
                });
            }
        }
    }
    
    if (needFixList.length === 0) {
        message.reply('✅ Không có tên nào cần fix! Tất cả đã sử dụng display name.');
        return;
    }
    
    let response = `📋 **Có ${needFixList.length} tên cần fix:**\n\`\`\`\n`;
    needFixList.slice(0, 10).forEach(item => {
        response += `${item.current} -> ${item.suggested}\n`;
    });
    if (needFixList.length > 10) {
        response += `... và ${needFixList.length - 10} tên khác\n`;
    }
    response += `\`\`\`\n💡 Dùng \`!fixnames\` để tự động sửa tất cả.`;
    
    message.reply(response);
}

// Command xử lý thủ công (optional)
client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot) return;
    
    // Command để force scan (chỉ admin mới dùng được)
    if (message.content === '!scan' && message.member.permissions.has('Administrator')) {
        message.reply('🔍 Starting manual scan...');
        await scanAllMembers(message.guild);
        message.reply('✅ Manual scan completed!');
    }
    
    // Command để fix tên từ username thành display name
    if (message.content === '!fixnames' && message.member.permissions.has('Administrator')) {
        const replyMsg = await message.reply('🔧 Đang fix tên từ username thành display name...');
        try {
            const fixedCount = await fixUsernameToDisplayName(message.guild);
            await replyMsg.edit(`✅ Hoàn thành! Đã fix ${fixedCount} tên từ username thành display name.`);
        } catch (error) {
            log(`❌ Error in fixnames command: ${error.message}`);
            await replyMsg.edit('❌ Có lỗi xảy ra khi fix tên!');
        }
    }
    
    // Command để kiểm tra những tên nào cần fix
    if (message.content === '!checknames' && message.member.permissions.has('Administrator')) {
        await checkNamesNeedFix(message);
    }
    
    // Command để kiểm tra config
    if (message.content === '!config' && message.member.permissions.has('Administrator')) {
        message.reply(`\`\`\`
📋 Bot Configuration:
- Target Role ID: ${CONFIG.TARGET_ROLE_ID}
- Tag Prefix: ${CONFIG.TAG_PREFIX}
- Check Interval: ${CONFIG.CHECK_INTERVAL / 1000}s
- Process Count: ${processCount}
- Currently Processing: ${isProcessing}
\`\`\``);
    }

    // Command để kiểm tra permissions của bot
    if (message.content === '!permissions' && message.member.permissions.has('Administrator')) {
        const botMember = message.guild.members.cache.get(client.user.id);
        const permissions = botMember.permissions;
        const hasManageNicknames = permissions.has('ManageNicknames');
        
        message.reply(`\`\`\`
🔐 Bot Permissions Check:
- Manage Nicknames: ${hasManageNicknames ? '✅ YES' : '❌ NO'}
- Bot Role Position: ${botMember.roles.highest.position}
- Can manage most members: ${hasManageNicknames ? 'YES (if role hierarchy allows)' : 'NO'}

💡 Fix: 
1. Give bot 'Manage Nicknames' permission
2. Move bot role higher than target role in Server Settings > Roles
\`\`\``);
    }
});

// Xử lý process signals để graceful shutdown
process.on('SIGINT', () => {
    log('🛑 Received SIGINT, shutting down gracefully...');
    client.destroy();
    process.exit(0);
});

process.on('SIGTERM', () => {
    log('🛑 Received SIGTERM, shutting down gracefully...');
    client.destroy();
    process.exit(0);
});

// Xử lý uncaught exceptions
process.on('uncaughtException', (error) => {
    log(`💥 Uncaught Exception: ${error.message}`);
    log('🔄 Restarting in 5 seconds...');
    setTimeout(() => {
        process.exit(1);
    }, 5000);
});

process.on('unhandledRejection', (reason, promise) => {
    log(`💥 Unhandled Rejection at: ${promise}, reason: ${reason}`);
});

// Đăng nhập bot
client.login(process.env.DISCORD_TOKEN);
