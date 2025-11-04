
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
app.post("/movevoice", async (req, res) => {
  const { username, channel, secret } = req.body;

  // titkos jelszó ellenőrzés
  if (secret !== API_SECRET) {
    console.warn("🚫 Hibás titkos kulcs próbálkozás!");
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // továbbküldés a Bisecten futó Discord botnak
    const response = await fetch(DISCORD_BOT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, channel, secret }),
    });

    const text = await response.text();
    console.log(`📨 Kérés továbbítva: ${username} → ${channel}`);
    res.send(text);
  } catch (err) {
    console.error("❌ Hiba a Bisect API hívásnál:", err);
    res.status(500).json({ error: "Szerver hiba a továbbításkor." });
  }
});

// Railway port
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🌐 API szerver fut a ${PORT}-on`));
