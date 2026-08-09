const mongoose = require("mongoose");

const HelperOfferSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    accepted: { type: Boolean, default: false },
    offeredAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const RequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "Study & Learning",
        "Technology",
        "Household",
        "Accessibility",
        "Borrow / Give Away",
        "Errands",
        "Other",
      ],
      default: "Other",
    },
    tags: [{ type: String }],
    urgency: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    neededBy: {
      type: String,
      enum: ["Today", "Tomorrow", "This Week", "Flexible"],
      default: "Flexible",
    },
    community: { type: String, default: "KIET Campus" },
    imageUrl: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    createdByName: { type: String, required: true },
    helpers: [HelperOfferSchema],
    status: {
      type: String,
      enum: ["OPEN", "HELP_OFFERED", "ACCEPTED", "RESOLVED"],
      default: "OPEN",
    },
    aiSuggestedSkills: [{ type: String }],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", RequestSchema);
