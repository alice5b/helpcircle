require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const { attachUser } = require("./middleware/auth");
const authRoutes = require("./routes/authRoutes");
const requestRoutes = require("./routes/requestRoutes");
const userRoutes = require("./routes/userRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "5mb" })); // 5mb allows small base64 demo images
app.use(attachUser);

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "HelpCircle API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);

// Consistent 404 for unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Not found." });
});

// Global error handler — never leak stack traces / raw errors to the client.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Something went wrong on our end." });
});

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("⚠️  MONGODB_URI is not set. Set it in server/.env before starting the app.");
  } else {
    try {
      await mongoose.connect(uri);
      console.log("✅ Connected to MongoDB");
    } catch (err) {
      console.error("❌ Could not connect to MongoDB:", err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`🚀 HelpCircle API listening on http://localhost:${PORT}`);
  });
}

start();
