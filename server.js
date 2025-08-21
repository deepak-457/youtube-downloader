// server.js
const express = require("express");
const ytdl = require("ytdl-core");
const cors = require("cors");

const app = express();
app.use(cors());

// API: /download?url=YOUTUBE_LINK
app.get("/download", async (req, res) => {
  const videoURL = req.query.url;
  if (!videoURL) {
    return res.status(400).json({ error: "YouTube URL is required!" });
  }

  try {
    // 🔹 Video Info
    const info = await ytdl.getInfo(videoURL);

    // 🔹 Duration (seconds -> mm:ss format)
    const lengthSec = parseInt(info.videoDetails.lengthSeconds, 10);
    const minutes = Math.floor(lengthSec / 60);
    const seconds = lengthSec % 60;
    const duration = `${minutes}:${seconds.toString().padStart(2, "0")}`;

    // 🔹 Formats filter (video+audio only, mp4)
    const formats = info.formats
      .filter(f => f.hasVideo && f.hasAudio && f.container === "mp4" && f.qualityLabel)
      .map(f => ({
        quality: f.qualityLabel,
        url: f.url
      }));

    res.json({
      title: info.videoDetails.title,
      duration,
      thumbnail: info.videoDetails.thumbnails.slice(-1)[0], // highest resolution
      formats
    });

  } catch (err) {
    console.error("❌ Error:", err.message);
    res.status(500).json({ error: "Failed to fetch video info" });
  }
});

// Server run
app.listen(5000, () => {
  console.log("✅ Server running on http://localhost:5000");
});
