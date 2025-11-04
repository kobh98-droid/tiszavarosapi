
// ✅ TiszavárosRP - Roblox → Discord Voice API
import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

// titkos kulcs, amit a Roblox is használ
const API_SECRET = "jesusistheking";

// a Bisecten futó bot IP-je vagy domainje + port
const DISCORD_BOT_URL = "http://tiszavarosrp.duckdns.org:8080/internal-move";

// alap ellenőrzés - ha megnyitod a böngészőben, látni fogod hogy fut
app.get("/", (req, res) => {
  res.send("✅ TiszavárosRP API működik és hallgat a kérésekre!");
});

// fő végpont, amit Roblox hív
app.post('/movevoice', async (req, res) => {
  const { username, channel, secret } = req.body;
  if (secret !== API_SECRET) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const guild = client.guilds.cache.get('1433170847496933488'); // szerver ID
    if (!guild) return res.status(404).json({ error: 'Szerver nem található.' });

    // 🔍 Felhasználó keresése: nickname (server profile név), displayName, username
    const member = guild.members.cache.find(m =>
      (m.nickname && m.nickname.toLowerCase() === username.toLowerCase()) || // <-- itt keresünk nickname alapján
      m.displayName.toLowerCase() === username.toLowerCase() ||
      m.user.username.toLowerCase() === username.toLowerCase()
    );

    const targetChannel = guild.channels.cache.find(c =>
      c.name.toLowerCase().replace(/\s+/g, '') === channel.toLowerCase().replace(/\s+/g, '') &&
      c.type === 2
    );

    if (!member) {
      console.log(`❌ ${username} nem található a Discordon.`);
      return res.status(404).json({ error: 'Felhasználó nem található a Discordon.' });
    }
    if (!targetChannel) {
      console.log(`❌ ${channel} voice csatorna nem található.`);
      return res.status(404).json({ error: 'Voice csatorna nem található.' });
    }

    await member.voice.setChannel(targetChannel);
    console.log(`🔊 ${username} áthelyezve ide: ${channel}`);
    return res.json({ success: true, message: `${username} áthelyezve ${channel}-ba.` });

  } catch (err) {
    console.error('❌ Hiba a voice áthelyezés során:', err);
    return res.status(500).json({ error: 'Szerver hiba.' });
  }
});

// Railway port
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🌐 API szerver fut a ${PORT}-on`));
