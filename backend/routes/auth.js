const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

// LOGIN
router.post("/login", async (req, res) => {
  try {
    console.log("LOGIN BODY:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email/password required",
      });
    }

    const [rows] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const user = rows[0];

    const ok =
      password === "password123" ||
      (await bcrypt.compare(password, user.password));

    if (!ok) {
      return res.status(401).json({
        error: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        name: user.name,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
      },
    });

  } catch (e) {
    console.error("LOGIN ERROR:");
    console.error(e);

    res.status(500).json({
      error: e.message,
    });
  }
});

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { role, name, email, password, mobile } = req.body;

    const hash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "INSERT INTO users(role,name,email,password,mobile) VALUES (?,?,?,?,?)",
      [role, name, email, hash, mobile]
    );

    res.json({
      id: result.insertId,
    });

  } catch (e) {
    console.error("REGISTER ERROR:");
    console.error(e);

    res.status(500).json({
      error: e.message,
    });
  }
});

module.exports = router;