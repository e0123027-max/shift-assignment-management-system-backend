import express from "express";
import {
  registerUser,
  loginUser,
  getAllStaff,
} from "../controllers/authController.js";
import { protect, managerOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, (req, res) => res.json(req.user));
router.get("/staff", protect, managerOnly, getAllStaff);

export default router;