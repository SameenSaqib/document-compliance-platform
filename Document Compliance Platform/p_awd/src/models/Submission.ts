import mongoose from "mongoose";

const auditSchema = new mongoose.Schema({
  score: Number,
  missing: [String],
  errors: [String],
  suggestions: [String],
  summary: String
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true
  },
  documentName: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: "Pending"
  },
  version: {
    type: Number,
    default: 1
  },
  audit: auditSchema,
  history: [
    {
      version: Number,
      projectId: mongoose.Schema.Types.ObjectId,
      documentName: String,
      content: String,
      date: Date,
      audit: auditSchema
    }
  ]
}, { timestamps: true });

export default mongoose.models.Submission ||
  mongoose.model("Submission", submissionSchema);