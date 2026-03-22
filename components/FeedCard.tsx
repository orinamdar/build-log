'use client'

import { BuildLog } from '@/lib/supabase'

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#14b8a6',
  '#f59e0b', '#3b82f6', '#10b981', '#f97316',
]

function avatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export default function FeedCard({ post }: { post: BuildLog }) {
  return (
    <div
      style={{
        background: '#161b27',
        border: '1px solid #1e2535',
        borderRadius: '12px',
        padding: '20px',
        display: 'flex',
        gap: '14px',
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#2d3a50')}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#1e2535')}
    >
      {/* Avatar */}
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: avatarColor(post.name),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '14px',
          fontWeight: 700,
          color: '#fff',
          flexShrink: 0,
        }}
      >
        {initials(post.name)}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '15px' }}>{post.name}</span>
          <span style={{ fontSize: '13px', color: '#475569' }}>{timeAgo(post.created_at)}</span>
        </div>

        <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
          {post.description}
        </p>

        {post.project_link && (
          <a
            href={post.project_link}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              marginTop: '10px',
              fontSize: '13px',
              color: '#6366f1',
              textDecoration: 'none',
              fontWeight: 500,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
          >
            View Project →
          </a>
        )}
      </div>
    </div>
  )
}
