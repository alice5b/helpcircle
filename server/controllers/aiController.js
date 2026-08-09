const User = require("../models/User");
const { categorizeRequest, improveRequest, matchHelpers } = require("../services/aiService");

// POST /api/ai/categorize  { description }
async function categorize(req, res) {
  const { description } = req.body;
  if (!description || !description.trim()) {
    return res.status(400).json({ success: false, message: "Description is required." });
  }
  const result = await categorizeRequest(description);
  res.json({ success: true, ...result });
}

// POST /api/ai/improve-request  { description }
async function improve(req, res) {
  const { description } = req.body;
  if (!description || !description.trim()) {
    return res.status(400).json({ success: false, message: "Description is required." });
  }
  const result = await improveRequest(description);
  res.json({ success: true, ...result });
}

// POST /api/ai/match  { tags, suggestedSkills, community }
async function match(req, res) {
  try {
    const { tags = [], suggestedSkills = [], community } = req.body;
    const filter = community ? { community } : {};
    const helpers = await User.find(filter).lean();
    const matches = matchHelpers(tags, suggestedSkills, helpers).map((m) => ({
      id: m.helper._id,
      name: m.helper.name,
      avatarEmoji: m.helper.avatarEmoji,
      skills: m.helper.skills,
      matchedSkills: m.matchedSkills,
      score: m.score,
    }));
    res.json({ success: true, matches });
  } catch (err) {
    res.json({ success: true, matches: [] }); // graceful fallback: empty suggestions, never crash
  }
}

module.exports = { categorize, improve, match };
