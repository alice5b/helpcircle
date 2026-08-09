const User = require("../models/User");
const Request = require("../models/Request");

// GET /api/users/:id
async function getUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    res.json({ success: true, user });
  } catch (err) {
    res.status(404).json({ success: false, message: "User not found." });
  }
}

// PUT /api/users/:id
async function updateUser(req, res) {
  try {
    const { name, community, skills, bio, avatarEmoji } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, community, skills, bio, avatarEmoji },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not update profile." });
  }
}

// GET /api/users/:id/dashboard
async function getDashboard(req, res) {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    const myRequests = await Request.find({ createdBy: userId }).sort({ createdAt: -1 }).lean();
    const helping = await Request.find({ "helpers.user": userId }).sort({ createdAt: -1 }).lean();

    const stats = {
      requestsPosted: myRequests.length,
      requestsResolved: myRequests.filter((r) => r.status === "RESOLVED").length,
      helpGiven: user.helpGiven,
      communityImpact: user.helpGiven + user.requestsResolved,
    };

    res.json({ success: true, user, stats, myRequests, helping });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not load dashboard." });
  }
}

// GET /api/users?community=&skill=
async function listHelpers(req, res) {
  try {
    const { community, skill } = req.query;
    const filter = {};
    if (community) filter.community = community;
    if (skill) filter.skills = { $regex: skill, $options: "i" };
    const users = await User.find(filter).lean();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not load helpers." });
  }
}

module.exports = { getUser, updateUser, getDashboard, listHelpers };
