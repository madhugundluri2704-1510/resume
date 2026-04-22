'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Wand2, Loader2, CheckCircle2, BookmarkPlus } from 'lucide-react'
import Link from 'next/link'
import ProgressStepper from '@/components/ProgressStepper'

export default function Generate() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [saving, setSaving] = useState(false)

  const [retryCountdown, setRetryCountdown] = useState(0)

  const handleGenerate = async (retryAttempt = 0) => {
    setLoading(true)
    setGenerated(false)
    setRetryCountdown(0)
    
    try {
      const response = await fetch('/api/generate', { method: 'POST' })
      if (response.ok) {
        setGenerated(true)
        toast.success('Resume generated successfully!')
      } else {
        const error = await response.json()
        
        // Handle 429 Too Many Requests
        if (response.status === 429 && retryAttempt < 2) {
          const waitTime = 15; // 15 seconds
          setRetryCountdown(waitTime)
          toast.loading(`Quota reached. Retrying in ${waitTime}s...`, { id: 'retry-toast' })
          
          // Countdown timer
          const timer = setInterval(() => {
            setRetryCountdown(prev => {
              if (prev <= 1) {
                clearInterval(timer)
                handleGenerate(retryAttempt + 1)
                return 0
              }
              return prev - 1
            })
          }, 1000)
          
          return // Stop further execution for this attempt
        }
        
        toast.error(error.error || 'Failed to generate resume.', { id: 'retry-toast' })
      }
    } catch {
      toast.error('An error occurred. Please try again.')
    } finally {
      if (retryCountdown === 0) setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Fetch the generated resume from the preview API
      const previewRes = await fetch('/api/preview')
      if (!previewRes.ok) { toast.error('Could not retrieve generated resume.'); return }
      const { resume } = await previewRes.json()

      // Fetch profile for title
      const profileRes = await fetch('/api/profile')
      const profileData = profileRes.ok ? await profileRes.json() : {}

      const title = `${profileData.profile?.name || 'Resume'} – ${new Date().toLocaleDateString()}`

      const saveRes = await fetch('/api/resume/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          profileData: profileData.profile,
          generatedContent: resume,
        }),
      })

      if (saveRes.ok) {
        toast.success('Resume saved to your collection!')
        router.push('/dashboard')
      } else {
        const err = await saveRes.json()
        toast.error(err.message || 'Failed to save resume. Are you logged in?')
      }
    } catch {
      toast.error('An error occurred while saving.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <ProgressStepper currentStep={3} />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-800"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/40 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Wand2 className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Generate Resume</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Let AI craft your perfect, tailored resume</p>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700/50 rounded-xl p-4 mb-8">
            <p className="text-sm text-purple-700 dark:text-purple-300 text-center">
              Make sure you've saved your <strong>Profile</strong> (Step 1) and <strong>Job Description</strong> (Step 2) before generating.
            </p>
          </div>

          {!generated ? (
            <button
              onClick={() => handleGenerate()}
              disabled={loading || retryCountdown > 0}
              className="w-full flex justify-center items-center py-4 px-8 rounded-xl text-white font-bold text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 shadow-lg hover:shadow-xl gap-2"
            >
              {retryCountdown > 0 ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>Retrying in {retryCountdown}s...</span>
                </>
              ) : loading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span>AI is crafting your resume…</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-6 w-6" />
                  <span>Generate with AI</span>
                </>
              )}
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-center gap-3 py-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-700/50">
                <CheckCircle2 className="w-7 h-7 text-green-600 dark:text-green-400" />
                <p className="text-green-700 dark:text-green-300 font-semibold text-lg">Resume Generated!</p>
              </div>
              <div className="flex gap-3">
                <Link
                  href="/preview"
                  className="flex-1 py-3 text-center rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all shadow"
                >
                  Preview & Export →
                </Link>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-3 flex items-center justify-center gap-2 rounded-xl font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-all border border-purple-200 dark:border-purple-700"
                >
                  {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <><BookmarkPlus className="h-5 w-5" /> Save</>}
                </button>
              </div>
              <button
                onClick={handleGenerate}
                className="w-full py-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors underline-offset-2 hover:underline"
              >
                Regenerate
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </main>
  )
}