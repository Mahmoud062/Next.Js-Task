import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    todoId: { type: mongoose.Schema.Types.ObjectId, ref: "todo", required: true },
    action: { type: String, enum: ["create", "update", "delete"], required: true },
    from: { type: Object },
    to: { type: Object },
    source: { type: String },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const activityModel = mongoose.models.activity || mongoose.model("activity", activitySchema);
