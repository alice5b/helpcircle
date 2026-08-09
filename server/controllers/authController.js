const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    process.env.JWT_SECRET || "dev_secret_change_me",
    { expiresIn: "7d" }
  );
}

// POST /api/auth/register
async function register(req, res) {
  try {
    const { name, email, password, community } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, community });

    const token = signToken(user);
    const userSafe = user.toObject();
    delete userSafe.password;

    res.status(201).json({ success: true, token, user: userSafe });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not create account." });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");
    if (!user || !user.password) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = signToken(user);
    const userSafe = user.toObject();
    delete userSafe.password;

    res.json({ success: true, token, user: userSafe });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not log in." });
  }
}

// GET /api/auth/me
async function me(req, res) {
  if (!req.user) return res.status(401).json({ success: false, message: "Not logged in." });
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  res.json({ success: true, user });
}

module.exports = { register, login, me };
