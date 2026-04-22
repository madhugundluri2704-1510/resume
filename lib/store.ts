import fs from "fs";
import path from "path";

const USERS_FILE = path.join(process.cwd(), "users.json");
const RESUMES_FILE = path.join(process.cwd(), "resumes.json");

// ── User helpers ────────────────────────────────────────────────────────────
export interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string; // bcrypt hash
  createdAt: string;
  currentProfile?: any;
  currentJobDescription?: string;
  currentGeneratedResume?: string;
}

export function readUsers(): StoredUser[] {
  if (!fs.existsSync(USERS_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(USERS_FILE, "utf8")); }
  catch { return []; }
}

export function writeUsers(users: StoredUser[]) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

export function findUserByEmail(email: string): StoredUser | undefined {
  return readUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): StoredUser | undefined {
  return readUsers().find((u) => u.id === id);
}

export function createUser(data: { name: string; email: string; password: string }): StoredUser {
  const users = readUsers();
  const user: StoredUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: data.name,
    email: data.email.toLowerCase(),
    password: data.password,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  writeUsers(users);
  return user;
}

export function updateUser(id: string, updates: Partial<StoredUser>): StoredUser | undefined {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return undefined;
  users[idx] = { ...users[idx], ...updates };
  writeUsers(users);
  return users[idx];
}

// ── Resume helpers ───────────────────────────────────────────────────────────
export interface StoredResume {
  _id: string;
  userId: string;
  title: string;
  profileData?: object;
  jobDescription?: string;
  generatedContent: string;
  completionPercentage: number;
  createdAt: string;
}

export function readResumes(): StoredResume[] {
  if (!fs.existsSync(RESUMES_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(RESUMES_FILE, "utf8")); }
  catch { return []; }
}

export function writeResumes(resumes: StoredResume[]) {
  fs.writeFileSync(RESUMES_FILE, JSON.stringify(resumes, null, 2), "utf8");
}

export function getResumesByUser(userId: string): StoredResume[] {
  return readResumes()
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function saveResume(data: Omit<StoredResume, "_id" | "createdAt">): StoredResume {
  const resumes = readResumes();
  const resume: StoredResume = {
    ...data,
    _id: `resume_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  resumes.push(resume);
  writeResumes(resumes);
  return resume;
}

export function deleteResumeById(id: string, userId: string): boolean {
  const resumes = readResumes();
  const idx = resumes.findIndex((r) => r._id === id && r.userId === userId);
  if (idx === -1) return false;
  resumes.splice(idx, 1);
  writeResumes(resumes);
  return true;
}
