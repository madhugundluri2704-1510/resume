"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  User, FileText, Wand2, Eye, FolderOpen, Edit3,
  CheckCircle2, Circle, Clock, TrendingUp, Loader2
} from "lucide-react";

interface Resume {
  _id: string;
  title: string;
  createdAt: string;
  completionPercentage: number;
}

interface UserProfile {
  name: string;
  email: string;
}

const STEPS = [
  { label: "Profile", href: "/profile", icon: User, color: "blue" },
  { label: "Job Description", href: "/job-description", icon: FileText, color: "green" },
  { label: "Generate", href: "/generate", icon: Wand2, color: "purple" },
  { label: "Preview & Export", href: "/preview", icon: Eye, color: "pink" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await fetch("/api/auth/profile");
        if (!profileRes.ok) {
          router.push("/login");
          return;
        }
        const profileData = await profileRes.json();
        setUser(profileData.user);

        const resumesRes = await fetch("/api/resume/list");
        if (resumesRes.ok) {
          const resumesData = await resumesRes.json();
          setResumes(resumesData.resumes || []);
        }
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [router]);

  const handleDeleteResume = async (id: string) => {
    try {
      const res = await fetch(`/api/resume/delete?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setResumes((prev) => prev.filter((r) => r._id !== id));
        toast.success("Resume deleted");
      } else {
        toast.error("Failed to delete resume");
      }
    } catch {
      toast.error("An error occurred");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Welcome back, <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{user?.name?.split(" ")[0]}</span> 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Ready to build your next winning resume?
          </p>
        </motion.div>

        {/* Step Cards */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10"
        >
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" /> Build a New Resume
          </h2>

          {/* Progress Stepper */}
          <div className="relative">
            <div className="absolute top-8 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700 hidden md:block" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {STEPS.map((step, i) => (
                <Link href={step.href} key={step.label}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className={`relative bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-md hover:shadow-xl transition-all cursor-pointer`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-${step.color}-100 dark:bg-${step.color}-900/40`}>
                      <step.icon className={`w-6 h-6 text-${step.color}-600 dark:text-${step.color}-400`} />
                    </div>
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-xs font-semibold text-gray-400 dark:text-gray-500">Step {i + 1}</span>
                    </div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{step.label}</p>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Saved Resumes */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-purple-500" /> My Saved Resumes
            </h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">{resumes.length} resume{resumes.length !== 1 ? "s" : ""}</span>
          </div>

          {resumes.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-12 text-center">
              <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 font-medium">No saved resumes yet.</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Follow the steps above to generate your first resume!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resumes.map((resume) => (
                <motion.div
                  key={resume._id}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-md hover:shadow-xl transition-all p-6"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white truncate max-w-[180px]">{resume.title}</h3>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                  </div>

                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mb-4">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-1.5 rounded-full"
                      style={{ width: `${resume.completionPercentage}%` }}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/preview?id=${resume._id}`}
                      className="flex-1 py-2 text-center text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors flex items-center justify-center gap-1"
                    >
                      <Eye className="w-4 h-4" /> View
                    </Link>
                    <button
                      onClick={() => handleDeleteResume(resume._id)}
                      className="flex-1 py-2 text-center text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
