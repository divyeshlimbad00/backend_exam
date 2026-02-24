const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address']
  },
  password: {
    type: String,
    required: true
  },
  role: {
    id: { type: Number, required: true },
    name: {
      type: String,
      enum: ["MANAGER", "SUPPORT", "USER"],
      default: "USER",
      uppercase: true
    }
  }
}, { 
  timestamps: true
});

module.exports = mongoose.model("User", userSchema);