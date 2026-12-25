const crypto = require("crypto");

// Logged in admins: token -> when it stops working. Kept in memory, so a restart logs everyone out.
const sessions = new Map();
const LASTS_MS = 8 * 60 * 60 * 1000;

const hash = (value) => crypto.createHash("sha256").update(String(value)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));

exports.login = (req, res) => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return res.status(500).json({ message: "Admin login is not set up on the server" });
  }
  const { email, password } = req.body || {};
  const emailOk = same(String(email).trim().toLowerCase(), ADMIN_EMAIL.toLowerCase());
  if (!same(password, ADMIN_PASSWORD) || !emailOk) {
    return res.status(401).json({ message: "Invalid credentials" });
  }
  for (const [token, ends] of sessions) if (ends < Date.now()) sessions.delete(token);
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, Date.now() + LASTS_MS);
  res.json({ token });
};

exports.requireAdmin = (req, res, next) => {
  const token = (req.get("authorization") || "").replace(/^Bearer /, "");
  if (!(sessions.get(token) > Date.now())) return res.status(401).json({ message: "Please log in again" });
  next();
};
