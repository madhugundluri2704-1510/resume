"use client";

import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";

interface Step {
  label: string;
  href: string;
}

interface StepperProps {
  currentStep: number; // 1-4
}

const STEPS: Step[] = [
  { label: "Profile", href: "/profile" },
  { label: "Job Description", href: "/job-description" },
  { label: "Generate", href: "/generate" },
  { label: "Preview & Export", href: "/preview" },
];

export default function ProgressStepper({ currentStep }: StepperProps) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center justify-between">
        {STEPS.map((step, i) => {
          const stepNum = i + 1;
          const isDone = stepNum < currentStep;
          const isActive = stepNum === currentStep;
          return (
            <div key={step.label} className="flex items-center flex-1">
              <Link
                href={step.href}
                className="flex flex-col items-center group"
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow
                    ${isDone ? "bg-green-500 text-white" : ""}
                    ${isActive ? "bg-gradient-to-br from-blue-600 to-purple-600 text-white ring-4 ring-blue-200 dark:ring-blue-900" : ""}
                    ${!isDone && !isActive ? "bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500" : ""}
                  `}
                >
                  {isDone ? <CheckCircle2 className="w-5 h-5" /> : stepNum}
                </div>
                <span
                  className={`mt-2 text-xs font-medium hidden sm:block transition-colors
                    ${isActive ? "text-blue-600 dark:text-blue-400" : ""}
                    ${isDone ? "text-green-600 dark:text-green-400" : ""}
                    ${!isDone && !isActive ? "text-gray-400 dark:text-gray-500" : ""}
                  `}
                >
                  {step.label}
                </span>
              </Link>
              {i < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 rounded transition-colors
                    ${stepNum < currentStep ? "bg-green-400" : "bg-gray-200 dark:bg-gray-700"}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
