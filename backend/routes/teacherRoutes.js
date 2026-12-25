const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const AttendTeacher = require("../models/AttendTeacher");

const clean = (value) => (typeof value === "string" ? value.trim() : "");

router.post("/register", async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase(); // the attendance app looks teachers up in lower case
  const subject = clean(body.subject);
  const department = clean(body.department);
  const year = clean(body.year);
  const { password } = body;

  if (!name || !email || !subject || !department || !year) {
    return res.status(400).json({ message: "Missing or invalid fields" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Invalid email" });
  }
  // bcrypt ignores everything after 72 bytes
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Password must be 8 to 72 characters" });
  }

  try {
    if (await AttendTeacher.exists({ email })) {
      return res.status(409).json({ message: "Email already in use" });
    }
    await AttendTeacher.create({
      name, email, subject, department, year, password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ message: "Teacher created" });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "Email already in use" });
    console.error(err);
    res.status(500).json({ message: "Error creating teacher" });
  }
});

module.exports = router;
