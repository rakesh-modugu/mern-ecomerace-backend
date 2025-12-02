const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User"); 
const router = express.Router();

// LOGIN ROUTE
router.post("/", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email, Password rendu enter cheyyali" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User asalu ledu" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Password tappu bro" });
    }

    // Token generate 
    const token = jwt.sign(
      { userId: user._id }, 
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Success response
    res.json({ 
      message: "Login Success", 
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (err) {
    console.log("Login Error:", err); // Error vaste console lo chuskovachu
    res.status(500).json({ message: "Server error vachindi" });
  }
});

module.exports = router;