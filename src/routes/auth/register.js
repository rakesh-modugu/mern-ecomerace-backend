const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../../models/User");

const router = express.Router();

// REGISTER ROUTE
router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, password anni kavali" });
    }

    // Email already undemo check chestunna
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Ee email tho already user unnaru" });
    }

    // Password ni hash chestunna (Security kosam)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Kotha user ni create chestunna
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({ message: "User registered successfully", user: newUser });

  } catch (err) {
    console.log("Register Error:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;