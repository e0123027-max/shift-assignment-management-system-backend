import express from "express";
import {
  createAssignment,
  getAllAssignments,
  getMyAssignments,
} from "../controllers/assignmentController.js";
import { protect, managerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// STAFF view — their own assignments
router.get("/my", protect, getMyAssignments);

// MANAGER-only — view all, create assignments
router.get("/", protect, managerOnly, getAllAssignments);
router.post("/", protect, managerOnly, createAssignment);

export default router;