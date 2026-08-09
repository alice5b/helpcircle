const Request = require("../models/Request");
const User = require("../models/User");
const { categorizeRequest } = require("../services/aiService");

// GET /api/requests?search=&category=&status=&sort=
async function getRequests(req, res) {
  try {
    const { search, category, status, sort } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = category;
    if (status && status !== "All") filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
      ];
    }

    let query = Request.find(filter);
    if (sort === "urgency") {
      // high > medium > low — sort in JS after fetch since Mongo can't rank enums natively without a map
      const all = await query.lean();
      const rank = { high: 0, medium: 1, low: 2 };
      all.sort((a, b) => rank[a.urgency] - rank[b.urgency]);
      return res.json({ success: true, requests: all });
    }

    query = query.sort({ createdAt: -1 }); // newest first (default)
    const requests = await query.lean();
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not load requests." });
  }
}

// GET /api/requests/:id
async function getRequestById(req, res) {
  try {
    const request = await Request.findById(req.params.id).lean();
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });
    res.json({ success: true, request });
  } catch (err) {
    res.status(404).json({ success: false, message: "Request not found." });
  }
}

// POST /api/requests
async function createRequest(req, res) {
  try {
    const { title, description, category, neededBy, community, imageUrl, createdBy, createdByName } = req.body;

    if (!description || !createdBy || !createdByName) {
      return res.status(400).json({ success: false, message: "Description and user info are required." });
    }

    // AI categorization — falls back gracefully inside aiService if Gemini is unavailable.
    const ai = await categorizeRequest(description);

    const request = await Request.create({
      title: title && title.trim() ? title.trim() : description.slice(0, 60),
      description,
      category: category || ai.category,
      tags: ai.tags || [],
      urgency: ai.urgency || "medium",
      neededBy: neededBy || "Flexible",
      community: community || "KIET Campus",
      imageUrl: imageUrl || "",
      createdBy,
      createdByName,
      aiSuggestedSkills: ai.suggestedSkills || [],
    });

    res.status(201).json({ success: true, request, ai });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not create request." });
  }
}

// PUT /api/requests/:id
async function updateRequest(req, res) {
  try {
    const request = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not update request." });
  }
}

// POST /api/requests/:id/help  { userId, name }
async function offerHelp(req, res) {
  try {
    const { userId, name } = req.body;
    if (!userId || !name) {
      return res.status(400).json({ success: false, message: "User info is required to offer help." });
    }

    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });

    const already = request.helpers.some((h) => h.user.toString() === userId);
    if (!already) {
      request.helpers.push({ user: userId, name });
    }
    if (request.status === "OPEN") request.status = "HELP_OFFERED";

    await request.save();
    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not offer help." });
  }
}

// PUT /api/requests/:id/accept  { userId }
async function acceptHelper(req, res) {
  try {
    const { userId } = req.body;
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });

    request.helpers = request.helpers.map((h) => ({
      ...h.toObject(),
      accepted: h.user.toString() === userId,
    }));
    request.status = "ACCEPTED";
    await request.save();

    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not accept helper." });
  }
}

// PUT /api/requests/:id/resolve
async function resolveRequest(req, res) {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: "Request not found." });

    request.status = "RESOLVED";
    await request.save();

    // Bump lightweight stats for requester + accepted helper.
    await User.findByIdAndUpdate(request.createdBy, { $inc: { requestsResolved: 1 } });
    const accepted = request.helpers.find((h) => h.accepted);
    if (accepted) {
      await User.findByIdAndUpdate(accepted.user, { $inc: { helpGiven: 1 } });
    }

    res.json({ success: true, request });
  } catch (err) {
    res.status(500).json({ success: false, message: "Could not resolve request." });
  }
}

module.exports = {
  getRequests,
  getRequestById,
  createRequest,
  updateRequest,
  offerHelp,
  acceptHelper,
  resolveRequest,
};
