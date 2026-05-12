import Shift from "../models/Shift.js";

export const createShift = async (req, res) => {
  try {
    const { label, startTime, endTime } = req.body;
    if (!startTime || !endTime) {
      return res
        .status(400)
        .json({ message: "startTime and endTime are required" });
    }
    const shift = await Shift.create({
      label: label || "",
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      createdBy: req.user._id,
    });
    res.status(201).json(shift);
  } catch (error) {
    console.error("CREATE SHIFT ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getShifts = async (req, res) => {
  try {
    const shifts = await Shift.find()
      .populate("createdBy", "name email role")
      .sort({ startTime: 1 });
    res.json(shifts);
  } catch (error) {
    console.error("GET SHIFTS ERROR:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};