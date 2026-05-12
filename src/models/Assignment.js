import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shift: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shift",
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Prevent the same staff being assigned the exact same shift twice
assignmentSchema.index({ staff: 1, shift: 1 }, { unique: true });

const Assignment = mongoose.model("Assignment", assignmentSchema);
export default Assignment;