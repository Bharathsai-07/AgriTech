// Simple script to run database seeding
const { exec } = require("child_process");
const path = require("path");

console.log("Starting database seeding...");

// Run the seed script
exec(
  "node scripts/seed-data.js",
  { cwd: process.cwd() },
  (error, stdout, stderr) => {
    if (error) {
      console.error("Error running seed script:", error);
      return;
    }

    if (stderr) {
      console.error("Seed script stderr:", stderr);
    }

    console.log("Seed script output:", stdout);
    console.log("Database seeding completed!");
  }
);
