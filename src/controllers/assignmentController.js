import Assignment from "../models/Assignment.js";
import Shift from "../models/Shift.js";
import User from "../models/user.js";

// POST /api/assignments  (MANAGER only)
// Body: { staffId, shiftId }
export const createAssignment = async (req, res) => {
  try {
    const { staffId, shiftId } = req.body;

    if (!staffId || !shiftId) {
      return res
        .status(400)
        .json({ message: "staffId and shiftId are required" });
    }

    // Verify staff exists and has STAFF role
    const staff = await User.findById(staffId);
    if (!staff) {
      return res.status(404).json({ message: "Staff member not found" });
    }
    if (staff.role !== "STAFF") {
      return res
        .status(400)
        .json({ message: "Assignments can only target users with STAFF role" });
    }

    // Verify shift exists
    const targetShift = await Shift.findById(shiftId);
    if (!targetShift) {
      return res.status(404).json({ message: "Shift not found" });
    }

    // ---- OVERLAP DETECTION (the critical business rule) ----
    //
    // Find all existing assignments for this staff member, populate the shift,
    // and check if any of them overlap with the target shift.
    //
    // Two intervals [a.start, a.end) and [b.start, b.end) overlap iff:
    //     a.start < b.end  AND  a.end > b.start
    //
    // We do this as an aggregation pipeline so the DB filters for us.

    const overlapping = await Assignment.aggregate([
      { $match: { staff: staff._id } },
      {
        $lookup: {
          from: "shifts",
          localField: "shift",
          foreignField: "_id",
          as: "shiftData",
        },
      },
      { $unwind: "$shiftData" },
      {
        $match: {
          "shiftData.startTime": { $lt: targetShift.endTime },
          "shiftData.endTime": { $gt: targetShift.startTime },
        },
      },
    ]);

    if (overlapping.length > 0) {
      return res.status(409).json({
        message: "Assignment overlaps with an existing shift for this staff",
        conflictingShift: {
          _id: overlapping[0].shiftData._id,
          label: overlapping[0].shiftData.label,
          startTime: overlapping[0].shiftData.startTime,
          endTime: overlapping[0].shiftData.endTime,
        },
      });
    }

    // No overlap — create the assignment
    const assignment = await Assignment.create({
      staff: staff._id,
      shift: targetShift._id,
      assignedBy: req.user._id,
    });

    // Populate for the response
    await assignment.populate([
      { path: "staff", select: "name email role" },
      { path: "shift" },
      { path: "assignedBy", select: "name email role" },
    ]);

    res.status(201).json(assignment);
  } catch (error) {
    // Handle the duplicate-key error from the compound index
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "This staff is already assigned to this shift" });
    }
    console.error("CREATE ASSIGNMENT ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/assignments  (MANAGER only) — all assignments
export const getAllAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("staff", "name email role")
      .populate("shift")
      .populate("assignedBy", "name email role")
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    console.error("GET ASSIGNMENTS ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/assignments/my  (STAFF view — their own assigned shifts)
export const getMyAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({ staff: req.user._id })
      .populate("shift")
      .populate("assignedBy", "name email role")
      .sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    console.error("GET MY ASSIGNMENTS ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};