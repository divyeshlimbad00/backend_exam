const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const Ticket = require("../models/ticket");
const TicketComment = require("../models/comment");

const router = express.Router({ mergeParams: true });

router.post("/", verifyToken, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket)
      return res.status(404).json({ message: "Ticket not found" });

    if (req.user.role === "USER") {
      if (ticket.created_by.toString() !== req.user.id)
        return res.status(403).json({ message: "Not authorized" });
    }

    if (req.user.role === "SUPPORT") {
      if (!ticket.assigned_to ||
          ticket.assigned_to.toString() !== req.user.id)
        return res.status(403).json({ message: "Not authorized" });
    }

    const comment = await TicketComment.create({
      ticket_id: req.params.ticketId,
      user_id: req.user.id,
      comment: req.body.comment
    });

    res.status(201).json(comment);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/", verifyToken, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId);
    if (!ticket)
      return res.status(404).json({ message: "Ticket not found" });

    if (req.user.role === "USER") {
      if (ticket.created_by.toString() !== req.user.id)
        return res.status(403).json({ message: "Not authorized" });
    }

    if (req.user.role === "SUPPORT") {
      if (!ticket.assigned_to ||
          ticket.assigned_to.toString() !== req.user.id)
        return res.status(403).json({ message: "Not authorized" });
    }

    const comments = await TicketComment.find({
      ticket_id: req.params.ticketId
    })
      .populate("user_id", "name email role")
      .sort({ created_at: 1 });

    res.json(comments);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.patch("/:id", verifyToken, async (req, res) => {
  try {
    const comment = await TicketComment.findById(req.params.id);

    if (!comment)
      return res.status(404).json({ message: "Comment not found" });

    if (
      req.user.role !== "MANAGER" &&
      comment.user_id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    comment.comment = req.body.comment;
    await comment.save();

    res.json(comment);

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const comment = await TicketComment.findById(req.params.id);

    if (!comment)
      return res.status(404).json({ message: "Comment not found" });

    if (
      req.user.role !== "MANAGER" &&
      comment.user_id.toString() !== req.user.id
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await comment.deleteOne();

    res.json({ message: "Comment deleted successfully" });

  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;