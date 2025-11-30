const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User"); // Path correct ga chusko

const router = express.Router();

// LOGIN ROUTE
router.post("/", async (req, res) => {
  try {
    // Frontend nundi email, password testunna
    const { email, password } = req.body;

    // Rendu unnayo ledo check chestunna
    if (!email || !password) {
      return res.status(400).json({ message: "Email, Password rendu enter cheyyali" });
    }

    // DB lo user unnada check chestunna
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User asalu ledu" });
    }

    // Password correct aa kada check chestunna
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Password tappu bro" });
    }

    // Token generate chestunna
    // NOTE: Nee auth middleware lo 'userId' ani vadutunnav, so ikkada 'userId' ane ivvali payload lo.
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