const mongoose = require("mongoose");

const templateSchema = new mongoose.Schema({
  year: String,
  division: String,
  department: String,
  students: [
    {
      name: String,
      rollNo: Number,
    },
  ],
});

module.exports = mongoose.model("TeacherStudentTemplate", templateSchema);
