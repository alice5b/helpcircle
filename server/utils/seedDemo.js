/**
 * Seeds the database with demo users and demo requests so judges can explore
 * HelpCircle instantly without creating an account.
 *
 * Run with: npm run seed  (from /server, or `node utils/seedDemo.js`)
 */
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Request = require("../models/Request");

const DEMO_USERS = [
  { name: "Alice", email: "alice@demo.helpcircle", community: "KIET Campus", avatarEmoji: "👩", skills: ["Python", "Git & GitHub", "DSA"], isDemo: true, helpGiven: 6, requestsResolved: 3 },
  { name: "Rahul", email: "rahul@demo.helpcircle", community: "KIET Campus", avatarEmoji: "🧑", skills: ["Video Editing", "Premiere Pro", "CapCut"], isDemo: true, helpGiven: 9, requestsResolved: 2 },
  { name: "Priya", email: "priya@demo.helpcircle", community: "KIET Campus", avatarEmoji: "👩‍🎓", skills: ["Presentation Design", "Canva", "Public Speaking"], isDemo: true, helpGiven: 5, requestsResolved: 4 },
  { name: "Aman", email: "aman@demo.helpcircle", community: "KIET Campus", avatarEmoji: "🧑‍💻", skills: ["Git & GitHub", "Linux", "Web Development"], isDemo: true, helpGiven: 4, requestsResolved: 1 },
  { name: "Sara", email: "sara@demo.helpcircle", community: "KIET Campus", avatarEmoji: "👩‍🔬", skills: ["Math", "Physics", "Calculator lending"], isDemo: true, helpGiven: 3, requestsResolved: 2 },
  { name: "Dev", email: "dev@demo.helpcircle", community: "KIET Campus", avatarEmoji: "🧑‍🦱", skills: ["Moving Help", "Errands", "C Programming"], isDemo: true, helpGiven: 7, requestsResolved: 3 },
];

const DEMO_REQUESTS = [
  {
    title: "Need help with Python recursion",
    description: "I have an exam tomorrow and I'm stuck on recursion. Could someone explain it with an example?",
    category: "Study & Learning",
    tags: ["python", "recursion", "exam"],
    urgency: "high",
    neededBy: "Today",
    aiSuggestedSkills: ["Python", "DSA"],
  },
  {
    title: "Need help setting up Git",
    description: "I've never used Git before and need to push my first project to GitHub before Friday.",
    category: "Technology",
    tags: ["git", "github", "setup"],
    urgency: "medium",
    neededBy: "This Week",
    aiSuggestedSkills: ["Git & GitHub"],
  },
  {
    title: "Giving away DBMS textbooks",
    description: "I finished my DBMS course and have two textbooks I no longer need. Free to whoever wants them.",
    category: "Borrow / Give Away",
    tags: ["books", "dbms", "giveaway"],
    urgency: "low",
    neededBy: "Flexible",
    aiSuggestedSkills: [],
  },
  {
    title: "Need help designing a presentation",
    description: "I have a presentation tomorrow and don't know how to make it look good in Canva.",
    category: "Technology",
    tags: ["presentation", "canva", "design"],
    urgency: "high",
    neededBy: "Tomorrow",
    aiSuggestedSkills: ["Presentation Design", "Canva"],
  },
  {
    title: "Need help moving a small package",
    description: "I need help carrying a package from the campus gate to my hostel room, it's a bit heavy for me alone.",
    category: "Errands",
    tags: ["moving", "package", "hostel"],
    urgency: "medium",
    neededBy: "Today",
    aiSuggestedSkills: ["Moving Help"],
  },
  {
    title: "Need a calculator for tomorrow's exam",
    description: "My calculator broke and I have a math exam tomorrow morning. Can anyone lend me one for a few hours?",
    category: "Errands",
    tags: ["calculator", "exam", "math"],
    urgency: "high",
    neededBy: "Tomorrow",
    aiSuggestedSkills: ["Calculator lending"],
  },
  {
    title: "Need help understanding linked lists in C",
    description: "I'm confused about pointers and linked lists in C for my DSA assignment.",
    category: "Study & Learning",
    tags: ["c", "linked lists", "dsa"],
    urgency: "medium",
    neededBy: "This Week",
    aiSuggestedSkills: ["C Programming", "DSA"],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set. Add it to your .env file first.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB. Seeding demo data...");

  await User.deleteMany({ isDemo: true });
  await Request.deleteMany({ isDemo: true });

  const users = await User.insertMany(DEMO_USERS);
  console.log(`Created ${users.length} demo users.`);

  const requests = DEMO_REQUESTS.map((r, i) => ({
    ...r,
    community: "KIET Campus",
    isDemo: true,
    createdBy: users[i % users.length]._id,
    createdByName: users[i % users.length].name,
  }));

  await Request.insertMany(requests);
  console.log(`Created ${requests.length} demo requests.`);

  console.log("Demo seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
