require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Category = require("./models/Category");
const User = require("./models/User");

const CATEGORIES = [
  "Programming",
  "Graphic Design",
  "Languages",
  "Photography",
  "Video Editing",
  "Tutoring",
  "Web Design",
  "Music & Arts",
  "Writing & Speaking",
  "Business",
  "Lifestyle & Hobbies",
  "Other"
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  for (const name of CATEGORIES) {
    const exists = await Category.exists({
      nameKey: name.toLowerCase()
    });

    if (!exists) {
      await Category.create({ name });
    }
  }

  console.log("Categories ready");

  if (!process.env.ADMIN_PASSWORD) {
    console.log(
      "No ADMIN_PASSWORD in .env, so the admin account was skipped"
    );
  } else if (
    !(await User.exists({ email: "admin@skillswap.com" }))
  ) {
    const password = await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      10
    );

    await User.create({
      name: "Admin",
      email: "admin@skillswap.com",
      password,
      role: "admin",
      credits: 0
    });

    console.log("Admin account created");
  }

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});