const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

client.once('ready', async () => {
    console.log(`🚀 Bot logged in as ${client.user.tag}`);
    
    const guild = client.guilds.cache.first();
    if (!guild) {
        console.log('❌ No guild found!');
        return;
    }
    
    console.log(`🏰 Checking guild: ${guild.name}`);
    
    const botMember = guild.members.cache.get(client.user.id);
    if (!botMember) {
        console.log('❌ Bot member not found in guild!');
        return;
    }
    
    console.log('\n🔐 BOT PERMISSIONS CHECK:');
    console.log('=' .repeat(50));
    
    const permissions = botMember.permissions;
    const requiredPerms = [
        'ViewChannels',
        'SendMessages', 
        'ManageNicknames',
        'ChangeNickname'
    ];
    
    requiredPerms.forEach(perm => {
        const has = permissions.has(perm);
        console.log(`${has ? '✅' : '❌'} ${perm}: ${has ? 'YES' : 'NO'}`);
    });
    
    console.log('\n🏷️ ROLE HIERARCHY CHECK:');
    console.log('=' .repeat(50));
    console.log(`Bot's highest role: ${botMember.roles.highest.name} (Position: ${botMember.roles.highest.position})`);
    
    // Kiểm tra target role
    const targetRole = guild.roles.cache.get(process.env.TARGET_ROLE_ID);
    if (targetRole) {
        console.log(`Target role: ${targetRole.name} (Position: ${targetRole.position})`);
        console.log(`Can manage target role: ${botMember.roles.highest.position > targetRole.position ? '✅ YES' : '❌ NO'}`);
    } else {
        console.log('❌ Target role not found!');
    }
    
    console.log('\n👥 MEMBER MANAGEABILITY TEST:');
    console.log('=' .repeat(50));
    
    // Test với một vài members
    const members = guild.members.cache
        .filter(m => !m.user.bot && m.roles.cache.has(process.env.TARGET_ROLE_ID))
        .first(5);
    
    for (const member of members.values()) {
        console.log(`${member.manageable ? '✅' : '❌'} ${member.user.username}: ${member.manageable ? 'Can manage' : 'Cannot manage'}`);
        if (!member.manageable) {
            console.log(`   Reason: Bot role (${botMember.roles.highest.position}) must be higher than member's highest role (${member.roles.highest.position})`);
        }
    }
    
    console.log('\n💡 RECOMMENDATIONS:');
    console.log('=' .repeat(50));
    
    if (!permissions.has('ManageNicknames')) {
        console.log('❌ Grant "Manage Nicknames" permission to bot role');
    }
    
    if (targetRole && botMember.roles.highest.position <= targetRole.position) {
        console.log('❌ Move bot role above target role in role hierarchy');
    }
    
    if (permissions.has('ManageNicknames') && (!targetRole || botMember.roles.highest.position > targetRole.position)) {
        console.log('✅ Bot permissions look good!');
    }
    
    process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
