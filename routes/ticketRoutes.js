const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const allowRoles = require("../middleware/allowRoles");

const Ticket = require("../models/ticket");
const TicketComment = require("../models/comment");
const TicketStatusLog = require("../models/ticketStatusLog");

const router = express.Router();

router.post(
  "/",
  verifyToken,
  allowRoles("USER", "MANAGER"),
  async (req, res) => {
    try {
      const { title, description, priority } = req.body;

      if (!title || !description)
        return res.status(400).json({ message: "Title and description required" });

      const ticket = await Ticket.create({
        title,
        description,
        priority: priority || "MEDIUM",
        created_by: req.user.id
      });

      res.status(201).json(ticket);

    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

router.get(
  "/",
  verifyToken,
  allowRoles("MANAGER", "SUPPORT", "USER"),
  async (req, res) => {
    try {
      let filter = {};

      if (req.user.role === "USER") {
        filter.created_by = req.user.id;
      }

      if (req.user.role === "SUPPORT") {
        filter.assigned_to = req.user.id;
      }

      const tickets = await Ticket.find(filter)
        .populate("created_by", "name email role")
        .populate("assigned_to", "name email role")
        .sort({ created_at: -1 });

      res.json(tickets);

    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

router.patch(
  "/:id/assign",
  verifyToken,
  allowRoles("MANAGER", "SUPPORT"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket)
        return res.status(404).json({ message: "Ticket not found" });

      ticket.assigned_to = req.body.assigned_to;
      await ticket.save();

      res.json(ticket);

    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

router.patch(
  "/:id/status",
  verifyToken,
  allowRoles("MANAGER", "SUPPORT"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket)
        return res.status(404).json({ message: "Ticket not found" });

      const oldStatus = ticket.status;
      const newStatus = req.body.status;

      if (!newStatus)
        return res.status(400).json({ message: "New status required" });

      if (oldStatus === newStatus)
        return res.status(400).json({ message: "Status is already same" });

      ticket.status = newStatus;
      await ticket.save();

      await TicketStatusLog.create({
        ticket_id: ticket._id,
        old_status: oldStatus,
        new_status: newStatus,
        changed_by: req.user.id
      });

      res.json(ticket);

    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

router.delete(
  "/:id",
  verifyToken,
  allowRoles("MANAGER"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket)
        return res.status(404).json({ message: "Ticket not found" });

      await TicketComment.deleteMany({ ticket_id: req.params.id });
      await TicketStatusLog.deleteMany({ ticket_id: req.params.id });

      await ticket.deleteOne();

      res.json({ message: "Ticket deleted successfully" });

    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

const commentRoutes = require("./commentRoutes");
router.use("/:ticketId/comments", commentRoutes);

module.exports = router;