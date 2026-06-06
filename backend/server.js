require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// Database
require("./config/db");

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/faculty", require("./routes/faculty"));
app.use("/api/students", require("./routes/students"));
app.use("/api/courses", require("./routes/courses"));
app.use("/api/batches", require("./routes/batches"));
app.use("/api/payments", require("./routes/payments"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/logs", require("./routes/logs"));
app.use("/api/assessments", require("./routes/assessments"));
app.use("/api/skills", require("./routes/skills"));
app.use("/api/feedback", require("./routes/feedback"));
app.use("/api/analytics", require("./routes/analytics"));

// Health Check
app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    name: "EDU Platform API",
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});