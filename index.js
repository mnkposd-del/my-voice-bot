const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Bot is online!'));
app.listen(process.env.PORT || 3000);

const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, VoiceConnectionStatus, entersState } = require('@discordjs/voice');

const TOKEN = '.MTU3NjE5OTEzMDg4NjQ0NzI5Nw.G2WzZ4.IWTfbMl3Gmk0qOSsrYLAVbFTcAhccwmochTBmc';
const GUILD_ID = '1559968953470554163';
const CHANNEL_ID = '1561330525535207515';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates]
});

async function connectToVoice() {
  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const channel = await guild.channels.fetch(CHANNEL_ID);

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: false
    });

    connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(connection, VoiceConnectionStatus.Playing, 5_000),
          entersState(connection, VoiceConnectionStatus.Connecting, 5_000),
        ]);
      } catch (e) {
        connection.destroy();
        setTimeout(connectToVoice, 5000);
      }
    });

    console.log('เข้าห้องเสียงสำเร็จ!');
  } catch (err) {
    console.error('เข้าห้องไม่ได้:', err);
  }
}

client.once('ready', () => {
  console.log(`ออนไลน์ในชื่อ ${client.user.tag}`);
  connectToVoice();
});

client.login(TOKEN);
