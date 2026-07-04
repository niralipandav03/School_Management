const Class = require("../models/Class");

const SECTIONS = ["A", "B", "C", "D"];
const ACADEMIC_YEAR = "2025-26";

/**
 * Creates Classes 1–12 with Sections A–D if they don't already exist.
 * Safe to call on every server start — skips if already seeded.
 */
const seedClasses = async () => {
  const count = await Class.countDocuments();
  if (count >= 12) return; // already seeded

  const toCreate = [];
  for (let std = 1; std <= 12; std++) {
    const name = `Class ${std}`;
    const exists = await Class.findOne({ name });
    if (!exists) {
      toCreate.push({
        name,
        academicYear: ACADEMIC_YEAR,
        sections: SECTIONS.map((s) => ({ name: s, capacity: 40 })),
      });
    }
  }

  if (toCreate.length) {
    await Class.insertMany(toCreate);
    console.log(`Seeded ${toCreate.length} classes (1–12) with sections A, B, C, D`);
  }
};

module.exports = seedClasses;
