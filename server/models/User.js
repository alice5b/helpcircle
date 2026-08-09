const mongoose = require("mongoose");

// Simple User schema. Password is optional so the app can also run
// with the "demo user" flow without forcing full auth during the hackathon.
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false }, // hashed with bcrypt, optional for demo users
    community: { type: String, default: "KIET Campus" },
    avatarEmoji: { type: String, default: "🙂" },
    skills: [{ type: String }],
    bio: { type: String, default: "" },
    helpGiven: { type: Number, default: 0 },
    requestsResolved: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
