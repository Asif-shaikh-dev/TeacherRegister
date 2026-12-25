const express = require("express");
const cors = require("cors");
const { login, requireAdmin } = require("./auth");
const templateRoutes = require("./routes/templateRoutes");
const teacherRoutes = require("./routes/teacherRoutes");

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" })); // room for a large Excel list

app.post("/api/login", login);
app.use("/api/template", requireAdmin, templateRoutes);
app.use("/api/teachers", requireAdmin, teacherRoutes);

// Anything a route did not handle, such as broken JSON. Express needs all four arguments.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (!err.status || err.status >= 500) console.error(err);
  res.status(err.status || 500).json({ message: err.status < 500 ? "Bad request" : "Server error" });
});

module.exports = app;
