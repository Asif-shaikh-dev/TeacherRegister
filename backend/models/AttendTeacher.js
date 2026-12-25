const mongoose = require("mongoose");

// Shared with the attendance app, which reads the same collection.
const teacherSchema = new mongoose.Schema({
  email: { type: String, required: true },
  password: { type: String, required: true, select: false },
  name: { type: String, required: true },
  subject: String,
  department: String, // the HOD of this department manages the account
  teacherId: {
    type: String,
    default: function () {
      return this._id.toString();
    },
  },
  year: String,
});

module.exports = mongoose.model("AttendTeacher", teacherSchema);
