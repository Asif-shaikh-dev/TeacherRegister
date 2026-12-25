const express = require("express");
const router = express.Router();
const Template = require("../models/TeacherStudentTemplate");

const isText = (value) => typeof value === "string" && value.trim() !== "";

// Returns the student in a clean form, or null if the name or roll number is not usable.
const cleanStudent = (student) => {
  const roll = student?.rollNo;
  const rollNo = typeof roll === "number" || isText(roll) ? Number(roll) : NaN;
  if (!isText(student?.name) || !Number.isSafeInteger(rollNo) || rollNo < 1) return null;
  return { name: student.name.trim(), rollNo };
};

// POST /api/template/register
router.post("/register", async (req, res) => {
  const { year, division, department, students } = req.body || {};

  if (![year, division, department].every(isText) || !Array.isArray(students) || !students.length) {
    return res.status(400).json({ message: "Missing or invalid fields" });
  }
  const list = students.map(cleanStudent);
  if (list.includes(null)) {
    return res.status(400).json({
      message: `Student ${list.indexOf(null) + 1} needs a name and a roll number (a whole number from 1)`,
    });
  }

  const seen = new Set();
  const repeated = list.filter((s) => seen.size === seen.add(s.rollNo).size);
  if (repeated.length) {
    return res.status(409).json({ message: "The list has the same roll number twice", duplicates: repeated });
  }

  try {
    const filter = { year, division, department };
    const existing = await Template.findOne(filter);
    if (!existing) {
      await Template.create({ ...filter, students: list });
      return res.status(201).json({ message: "Template created successfully" });
    }

    // Adds the students only if none of the roll numbers is there, in one step,
    // so two people saving at the same time cannot add the same roll number.
    const { matchedCount } = await Template.updateOne(
      { _id: existing._id, "students.rollNo": { $nin: [...seen] } },
      { $push: { students: { $each: list } } }
    );
    if (!matchedCount) {
      const latest = await Template.findById(existing._id);
      const taken = new Set((latest?.students || []).map((s) => s.rollNo));
      return res.status(409).json({
        message: "Some roll numbers are already registered",
        duplicates: list.filter((s) => taken.has(s.rollNo)),
      });
    }
    res.status(200).json({ message: "Students added to existing template" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET students by year, department, division
router.get("/students", async (req, res) => {
  const { year, department, division } = req.query;

  if (![year, department, division].every(isText)) {
    return res.status(400).json({ message: "Missing year, department, or division" });
  }

  try {
    const template = await Template.findOne({ year, department, division }).lean();

    if (!template) {
      return res.status(404).json({ message: "No student data found for given filters" });
    }

    const students = template.students
      .map(({ name, rollNo }) => ({ name, rollNo }))
      .sort((a, b) => a.rollNo - b.rollNo);
    return res.status(200).json({ students });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
