const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();
/// REGISTER
router.post("/register", async (req, res) => {
  const { username, fullname, email, password } = req.body;

  if (!username || !fullname || !email || !password) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  try {
    // Generate salt manually
    const salt = await bcrypt.genSalt(10);

    // Hash password using salt
    const hashedPassword = await bcrypt.hash(password, salt);

    db.beginTransaction(async (err) => {
      if (err) throw err;

      db.query(
        "INSERT INTO users (username, fullname, email, salt, password) VALUES (?, ?, ?, ?, ?)",
        [username, fullname, email, salt, hashedPassword],
        (err, result) => {
          if (err) {
            console.error(err);

            return db.rollback(() => {
              res.status(500).json({
                message: err.sqlMessage,
              });
            });
          }

          const userId = result.insertId;

          const firstname = fullname.split(" ")[0] || "";
          const lastname = fullname.split(" ")[1] || "";

          db.query(
            "INSERT INTO user_profiles (user_id, first_name, last_name, email) VALUES (?, ?, ?, ?)",
            [userId, firstname, lastname, email],
            (err) => {
              if (err) {
                return db.rollback(() => {
                  res.status(500).json({ message: err.sqlMessage });
                });
              }

              db.commit((err) => {
                if (err) {
                  return db.rollback(() => {
                    res.status(500).json({ message: err.message });
                  });
                }

                res.status(201).json({
                  message: "User registered successfully",
                });
              });
            },
          );
        },
      );
    });
  } catch (err) {
    // console.error(err);
    res.status(500).json({
      message: "Server error",
    });
  }
});

/// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = `
    SELECT 
      u.id, u.username, u.fullname, u.email,u.password,
      p.first_name, p.last_name, p.phone, p.city, p.state, p.country
    FROM users u
    LEFT JOIN user_profiles p ON u.id = p.user_id
    WHERE u.email = ?
  `;

  db.query(sql, [email], async (err, results) => {
    if (err) return res.status(500).json(err);

    if (results.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = results[0];
    console.log("user: ", user);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("isMatch: ", isMatch);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const payload = {
      id: user.id,
      email: user.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      message: "Login successful",
      token: "Bearer " + token,
      user: user,
    });
  });
});

router.post("/logout", (req, res) => {
  res.status(200).json({
    Message: "Logout successfully",
  });
});
module.exports = router;
