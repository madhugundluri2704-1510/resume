'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Download, Printer, BookmarkPlus, Loader2, Eye } from 'lucide-react'
import ProgressStepper from '@/components/ProgressStepper'

export default function Preview() {
  const router = useRouter()
  const [resume, setResume] = useState('')
  const [formattedResume, setFormattedResume] = useState<{[key: string]: string}>({})
  const [saving, setSaving] = useState(false)
  const resumeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchResume = async () => {
      const response = await fetch('/api/preview')
      if (response.ok) {
        const data = await response.json()
        setResume(data.resume || 'No resume generated yet.')
        formatResume(data.resume || '')
      }
    }
    fetchResume()
  }, [])

  const formatResume = (text: string) => {
    const sections: {[key: string]: string} = {}
    const lines = text.split('\n')
    let currentSection = ''
    let currentContent = ''

    for (const line of lines) {
      if (line.startsWith('# ')) {
        if (currentSection) sections[currentSection] = currentContent.trim()
        currentSection = 'name'
        currentContent = line.replace('# ', '')
      } else if (line.startsWith('**') && line.endsWith('**')) {
        sections['role'] = line.replace(/\*\*/g, '')
      } else if (line.startsWith('## ')) {
        if (currentSection && currentSection !== 'name') sections[currentSection] = currentContent.trim()
        currentSection = line.replace('## ', '').toLowerCase().replace(/\s+/g, '_')
        currentContent = ''
      } else if (line.startsWith('### ')) {
        currentContent += line.replace('### ', '**') + '\n'
      } else if (line.startsWith('- ')) {
        currentContent += line + '\n'
      } else if (line.trim() === '---') {
        // skip
      } else if (line.trim()) {
        currentContent += line + '\n'
      }
    }
    if (currentSection) sections[currentSection] = currentContent.trim()
    setFormattedResume(sections)
  }

  const handleExportPDF = async () => {
    if (!resumeRef.current) return
    const toastId = toast.loading('Generating PDF…')
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2, useCORS: true, allowTaint: true, backgroundColor: '#ffffff',
      })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const imgHeight = (canvas.height * pdfWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(imgHeight, pdf.internal.pageSize.getHeight()))
      pdf.save('resume.pdf')
      toast.success('PDF downloaded!', { id: toastId })
    } catch {
      toast.error('Failed to generate PDF.', { id: toastId })
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const profileRes = await fetch('/api/profile')
      const profileData = profileRes.ok ? await profileRes.json() : {}
      const title = `${profileData.profile?.name || 'Resume'} – ${new Date().toLocaleDateString()}`
      const saveRes = await fetch('/api/resume/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, profileData: profileData.profile, generatedContent: resume }),
      })
      if (saveRes.ok) {
        toast.success('Resume saved to your collection!')
        router.push('/dashboard')
      } else {
        const err = await saveRes.json()
        toast.error(err.message || 'Please log in to save resumes.')
      }
    } catch {
      toast.error('An error occurred.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <ProgressStepper currentStep={4} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-6 mb-6 border border-gray-100 dark:border-gray-800"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/40 rounded-xl flex items-center justify-center">
                <Eye className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Preview & Export</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Your AI-generated resume</p>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap justify-center">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200 dark:border-purple-700 transition-all"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookmarkPlus className="h-4 w-4" />}
                Save
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              >
                <Printer className="h-4 w-4" /> Print
              </button>
              <button
                onClick={handleExportPDF}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-white bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 transition-all shadow"
              >
                <Download className="h-4 w-4" /> Download PDF
              </button>
            </div>
          </div>

          {/* A4 Resume Preview */}
          <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4">
            <div
              ref={resumeRef}
              className="bg-white mx-auto shadow border"
              style={{ width: '210mm', minHeight: '297mm', maxWidth: '100%', fontFamily: 'system-ui, -apple-system, sans-serif' }}
            >
              <div className="p-10 flex flex-col">
                {/* Header */}
                <div className="text-center mb-8 pb-4 border-b-2 border-gray-800">
                  <h1 className="text-4xl font-bold text-gray-900 mb-1 tracking-wide">{formattedResume.name || 'YOUR NAME'}</h1>
                  <p className="text-xl text-gray-700 font-medium mb-2">{formattedResume.role || 'Professional Title'}</p>
                  <div className="flex justify-center gap-6 text-sm text-gray-600">
                    <span>📧 {formattedResume.email || 'email@example.com'}</span>
                    <span>📍 Location</span>
                  </div>
                </div>

                {formattedResume.professional_summary && (
                  <div className="mb-6">
                    <h2 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider border-b border-gray-300 pb-1">Professional Summary</h2>
                    <p className="text-gray-700 leading-relaxed text-sm">{formattedResume.professional_summary}</p>
                  </div>
                )}

                {formattedResume.skills && (
                  <div className="mb-6">
                    <h2 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider border-b border-gray-300 pb-1">Skills</h2>
                    <div className="text-gray-700 text-sm">
                      {formattedResume.skills.split('\n').filter(Boolean).map((s, i) => (
                        <span key={i} className="inline-block mr-2 mb-1">{s.startsWith('- ') ? s.substring(2) : s}{i < formattedResume.skills.split('\n').filter(Boolean).length - 1 ? ' •' : ''}</span>
                      ))}
                    </div>
                  </div>
                )}

                {formattedResume.projects && (
                  <div className="mb-6">
                    <h2 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider border-b border-gray-300 pb-1">Projects</h2>
                    <div className="space-y-3 text-sm">
                      {formattedResume.projects.split('\n').map((line, i) => {
                        if (line.startsWith('**') && line.endsWith('**')) return <div key={i} className="font-semibold text-gray-800">{line.replace(/\*\*/g, '')}</div>
                        if (line.startsWith('- ')) return <div key={i} className="flex items-start ml-4"><span className="text-gray-500 mr-2 mt-1">•</span><span className="text-gray-700">{line.substring(2)}</span></div>
                        return null
                      })}
                    </div>
                  </div>
                )}

                {formattedResume.education && (
                  <div className="mb-6">
                    <h2 className="text-sm font-bold text-gray-900 mb-2 uppercase tracking-wider border-b border-gray-300 pb-1">Education</h2>
                    <div className="text-gray-700 text-sm space-y-1">
                      {formattedResume.education.split('\n').filter(Boolean).map((line, i) => <div key={i}>{line}</div>)}
                    </div>
                  </div>
                )}

                <div className="flex-grow" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  )
}