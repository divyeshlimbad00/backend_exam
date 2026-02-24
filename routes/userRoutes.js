const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const allowRoles = require("../middleware/allowRoles");
const User = require("../models/User");

const router = express.Router();

router.post("/", verifyToken, allowRoles("MANAGER"), async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", verifyToken, allowRoles("MANAGER", "SUPPORT"), async (req, res) => {
  const users = await User.find();
  res.json(users);
});

router.put("/:id", verifyToken, allowRoles("MANAGER", "SUPPORT"), async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

router.delete("/:id", verifyToken, allowRoles("MANAGER"), async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
});

module.exports = router;