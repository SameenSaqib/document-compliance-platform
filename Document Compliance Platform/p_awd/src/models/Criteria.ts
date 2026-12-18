import mongoose from "mongoose";

const criteriaSchema = new mongoose.Schema({
  title: { type: String, required: true },
  keywords: [String],
  sections: [String],
  evidence: [String]
});

export default mongoose.models.Criteria ||
  mongoose.model("Criteria", criteriaSchema);