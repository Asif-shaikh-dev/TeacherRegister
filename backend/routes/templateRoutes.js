const express = require("express");
const router = express.Router();
const Template = require("../models/TeacherStudentTemplate");
// console.log("Template Model Loaded:");
// POST /api/template/register
router.post("/register", async (req, res) => {
  const { year, division, department, students } = req.body;

  if (!year || !division || !department || !students || !Array.isArray(students)) {
    return res.status(400).json({ message: "Missing or invalid fields" });
  }

  try {
    const existing = await Template.findOne({ year, division, department });

    if (existing) {
      const existingRollNos = new Set(existing.students.map(s => Number(s.rollNo)));
      const duplicateStudents = students.filter(s => existingRollNos.has(Number(s.rollNo)));

      if (duplicateStudents.length > 0) {
        return res.status(409).json({
          message: "Some roll numbers are already registered",
          duplicates: duplicateStudents,
        });
      }

      existing.students.push(...students);
      await existing.save();
      return res.status(200).json({ message: "Students added to existing template" });
    }

    // Create new template
    const newTemplate = new Template({ year, division, department, students });
    await newTemplate.save();
    res.status(201).json({ message: "Template created successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET students by year, department, division
router.get("/students", async (req, res) => {
  const { year, department, division } = req.query;

  if (!year || !department || !division) {
    return res.status(400).json({ message: "Missing year, department, or division" });
  }

  try {
    const template = await Template.findOne({ year, department, division });

    if (!template) {
      return res.status(404).json({ message: "No student data found for given filters" });
    }

    return res.status(200).json({ students: template.students });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
