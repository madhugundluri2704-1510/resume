'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { FileText, Loader2 } from 'lucide-react'
import ProgressStepper from '@/components/ProgressStepper'

export default function JobDescription() {
  const router = useRouter()
  const [jobDesc, setJobDesc] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await fetch('/api/job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobDescription: jobDesc }),
      })
      if (response.ok) {
        toast.success('Job description saved! Ready to generate.')
        router.push('/generate')
      } else {
        toast.error('Failed to save job description.')
      }
    } catch {
      toast.error('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <ProgressStepper currentStep={2} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-800"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Job Description</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Paste the job posting so AI can tailor your resume perfectly
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2" htmlFor="jobDesc">
                Job Posting
              </label>
              <textarea
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all resize-none"
                id="jobDesc"
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                placeholder="Paste the complete job description here. Include requirements, responsibilities, and qualifications…"
                rows={14}
                required
              />
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500 text-right">{jobDesc.length} characters</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-6 rounded-xl text-white font-semibold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 shadow-lg hover:shadow-xl"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save & Continue →'}
            </button>
          </form>
        </motion.div>
      </div>
    </main>
  )
}