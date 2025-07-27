const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const AttendTeacher = require("../models/AttendTeacher");

router.post("/register", async (req, res) => {
    try {
        const { name, email, password, subject, year } = req.body;

        const existingEmail = await AttendTeacher.findOne({ email });
        if (existingEmail) return res.status(400).json({ message: "Email already in use" });

        // const existingTeacherId = await AttendTeacher.findOne({ teacherId });
        // if (existingTeacherId) return res.status(400).json({ message: "Teacher ID already in use" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const teacher = new AttendTeacher({
            name,
            email,
            password: hashedPassword,
            subject,
            year
        });

        await teacher.save();
        res.status(201).json({ message: "Teacher created", teacher });
    } catch (err) {
        res.status(500).json({ message: "Error creating teacher" });
    }
});


module.exports = router;