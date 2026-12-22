import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  deadline: {
    type: String,
    required: true
  },
  criteriaId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Criteria"
  }
}, { timestamps: true });

export default mongoose.models.Project ||
  mongoose.model("Project", projectSchema);