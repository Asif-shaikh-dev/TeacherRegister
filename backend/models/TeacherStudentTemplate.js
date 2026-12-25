const mongoose = require("mongoose");

// Shared with the attendance app, which reads the same collection.
const templateSchema = new mongoose.Schema({
  year: String,
  division: String,
  department: String,
  students: [
    {
      _id: false,
      name: String,
      rollNo: Number,
      subjects: { type: [String], default: undefined }, // set by the attendance app
    },
  ],
});

module.exports = mongoose.model("TeacherStudentTemplate", templateSchema);
