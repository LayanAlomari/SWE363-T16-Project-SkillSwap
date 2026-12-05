const User = require("../models/User");
const { httpError } = require("../middleware/auth");

// Fields a user is allowed to edit on the Edit Profile page
const EDITABLE_FIELDS = ["name", "headline", "bio", "skills", "wantsToLearn", "languages", "availability"];

// Public profile: no email, password, credits, or reset token
const publicProfile = (user) => ({
  id: user._id,
  name: user.name,
  headline: user.headline,
  bio: user.bio,
  skills: user.skills,
  wantsToLearn: user.wantsToLearn,
  languages: user.languages,
  availability: user.availability,
  joined: user.joined,
});

// PUT /api/users/me (requires protect)
const updateMe = async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select("-password");

  res.status(200).json({
    success: true,
    data: { user: { ...publicProfile(user), email: user.email, credits: user.credits, role: user.role, status: user.status } },
    message: "Profile updated successfully.",
  });
};

// GET /api/users/:id (public)
const getUserProfile = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw httpError(404, "User not found.");
  }

  res.status(200).json({ success: true, data: { user: publicProfile(user) }, message: "" });
};

module.exports = { updateMe, getUserProfile };