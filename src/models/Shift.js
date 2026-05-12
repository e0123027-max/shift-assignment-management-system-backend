import mongoose from "mongoose";

const shiftSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "" },
    startTime: { type: Date, required: [true, "Start time is required"] },
    endTime: { type: Date, required: [true, "End time is required"] },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

shiftSchema.pre("save", async function () {
  if (this.endTime <= this.startTime) {
    throw new Error("End time must be after start time");
  }
});

const Shift = mongoose.model("Shift", shiftSchema);
export default Shift;