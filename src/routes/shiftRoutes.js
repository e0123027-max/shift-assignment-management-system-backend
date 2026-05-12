import express from "express";
import { createShift, getShifts } from "../controllers/shiftController.js";
import { protect, managerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getShifts);
router.post("/", protect, managerOnly, createShift);

export default router;