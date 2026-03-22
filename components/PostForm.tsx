'use client'

import { useState } from 'react'
import { supabase, BuildLog } from '@/lib/supabase'

type Props = {
  onPosted: (post: BuildLog) => void
}

export default function PostForm({ onPosted }: Props) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [projectLink, setProjectLink] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !description.trim()) return
    setLoading(true)
    setError(null)

    const { data, error } = await supabase
      .from('build_logs')
      .insert({
        name: name.trim(),
        description: description.trim(),
        project_link: projectLink.trim() || null,
      })
      .select()
      .single()

    setLoading(false)

    if (error) {
      setError('Failed to post. Check your Supabase credentials and RLS policy.')
      return
    }

    onPosted({ ...(data as BuildLog), comment_count: 0, reaction_counts: {} })
    setName('')
    setDescription('')
    setProjectLink('')
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#0f1117',
    border: '1px solid #1e2535',
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#e2e8f0',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: '#161b27',
        border: '1px solid #1e2535',
        borderRadius: '14px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
      }}
    >
      <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#f1f5f9' }}>
        What did you ship?
      </h2>

      <input
        type="text"
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        style={inputStyle}
        onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
        onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
      />

      <textarea
        placeholder="What did you build or ship this week?"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
        rows={3}
        style={{ ...inputStyle, resize: 'vertical' }}
        onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
        onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
      />

      <input
        type="url"
        placeholder="Project link (optional)"
        value={projectLink}
        onChange={(e) => setProjectLink(e.target.value)}
        style={inputStyle}
        onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
        onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
      />

      {error && (
        <p style={{ margin: 0, color: '#f87171', fontSize: '13px' }}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading || !name.trim() || !description.trim()}
        style={{
          background: loading ? '#4338ca' : '#6366f1',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          padding: '11px 20px',
          fontSize: '15px',
          fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          opacity: !name.trim() || !description.trim() ? 0.5 : 1,
          transition: 'background 0.15s, opacity 0.15s',
          alignSelf: 'flex-start',
        }}
      >
        {loading ? 'Posting…' : 'Post it'}
      </button>
    </form>
  )
}
