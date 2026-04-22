import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please provide a resume title"],
    },
    profileData: {
      name: String,
      email: String,
      skills: String,
      projects: String,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    generatedContent: {
      type: String,
      required: true,
    },
    completionPercentage: {
      type: Number,
      default: 100,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Resume || mongoose.model("Resume", ResumeSchema);
