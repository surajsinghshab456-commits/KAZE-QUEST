import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { ensureWeaponsSeeded } from "./utils/progression.js";

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await connectDB();
    await ensureWeaponsSeeded();

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`KAZE QUEST Express API listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start KAZE QUEST Express API:", err.message);
    process.exit(1);
  }
}

startServer();
