'use client'

import { useState } from 'react'
import { BuildLog, Comment, supabase } from '@/lib/supabase'

const REACTIONS = ['🚀', '❤️', '🔥', '👏']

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
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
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
  const [expanded, setExpanded] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentCount, setCommentCount] = useState(post.comment_count ?? 0)
  const [loaded, setLoaded] = useState(false)
  const [commentName, setCommentName] = useState('')
  const [commentBody, setCommentBody] = useState('')
  const [posting, setPosting] = useState(false)
  const [reactions, setReactions] = useState<Record<string, number>>(post.reaction_counts ?? {})
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyName, setReplyName] = useState('')
  const [replyBody, setReplyBody] = useState('')
  const [postingReply, setPostingReply] = useState(false)

  async function handleToggle() {
    if (!expanded && !loaded) {
      const { data } = await supabase
        .from('comments')
        .select('*')
        .eq('post_id', post.id)
        .order('created_at', { ascending: true })
      setComments((data as Comment[]) ?? [])
      setLoaded(true)
    }
    setExpanded((prev) => !prev)
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault()
    if (!commentName.trim() || !commentBody.trim()) return
    setPosting(true)

    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: post.id, name: commentName.trim(), body: commentBody.trim(), parent_id: null })
      .select()
      .single()

    setPosting(false)
    if (error) return

    setComments((prev) => [...prev, data as Comment])
    setCommentCount((prev) => prev + 1)
    setCommentBody('')
  }

  async function handleReply(e: React.FormEvent, parentId: string) {
    e.preventDefault()
    if (!replyName.trim() || !replyBody.trim()) return
    setPostingReply(true)

    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: post.id, name: replyName.trim(), body: replyBody.trim(), parent_id: parentId })
      .select()
      .single()

    setPostingReply(false)
    if (error) return

    setComments((prev) => [...prev, data as Comment])
    setCommentCount((prev) => prev + 1)
    setReplyBody('')
    setReplyingTo(null)
  }

  async function handleReaction(emoji: string) {
    setReactions((prev) => ({ ...prev, [emoji]: (prev[emoji] ?? 0) + 1 }))
    await supabase.from('reactions').insert({ post_id: post.id, emoji })
  }

  const topLevel = comments.filter((c) => !c.parent_id)
  const repliesFor = (id: string) => comments.filter((c) => c.parent_id === id)

  const miniInput: React.CSSProperties = {
    flex: 1,
    background: '#0f1117',
    border: '1px solid #1e2535',
    borderRadius: '6px',
    padding: '7px 10px',
    color: '#e2e8f0',
    fontSize: '13px',
    outline: 'none',
  }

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
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: '15px' }}>{post.name}</span>
          <span style={{ fontSize: '13px', color: '#475569' }}>{timeAgo(post.created_at)}</span>
        </div>

        <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
          {post.description}
        </p>

        {/* Reactions */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '12px', flexWrap: 'wrap' }}>
          {REACTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReaction(emoji)}
              style={{
                background: reactions[emoji] ? '#1e1b4b' : '#0f1117',
                border: `1px solid ${reactions[emoji] ? '#6366f1' : '#1e2535'}`,
                borderRadius: '20px',
                padding: '4px 10px',
                fontSize: '13px',
                cursor: 'pointer',
                color: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'border-color 0.15s, background 0.15s',
              }}
            >
              {emoji} {reactions[emoji] ? <span style={{ color: '#a5b4fc' }}>{reactions[emoji]}</span> : null}
            </button>
          ))}
        </div>

        {/* Footer row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px', flexWrap: 'wrap' }}>
          {post.project_link && (
            <a
              href={post.project_link}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '13px', color: '#6366f1', textDecoration: 'none', fontWeight: 500 }}
              onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
              onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
            >
              View Project →
            </a>
          )}
          <button
            onClick={handleToggle}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#475569', fontSize: '13px', padding: 0,
              display: 'flex', alignItems: 'center', gap: '4px',
            }}
          >
            💬 {commentCount > 0 ? `${commentCount} comment${commentCount !== 1 ? 's' : ''}` : 'Comment'} {expanded ? '▲' : '▼'}
          </button>
        </div>

        {/* Inline comments */}
        {expanded && (
          <div style={{ marginTop: '16px', borderTop: '1px solid #1e2535', paddingTop: '14px' }}>
            {topLevel.length === 0 && (
              <p style={{ margin: '0 0 12px', color: '#475569', fontSize: '13px' }}>No comments yet.</p>
            )}

            {topLevel.map((c) => (
              <div key={c.id} style={{ marginBottom: '14px' }}>
                {/* Top-level comment */}
                <div>
                  <span style={{ fontWeight: 600, color: '#cbd5e1', fontSize: '13px' }}>{c.name}</span>
                  <span style={{ color: '#475569', fontSize: '12px', marginLeft: '8px' }}>{timeAgo(c.created_at)}</span>
                  <p style={{ margin: '2px 0 4px', color: '#94a3b8', fontSize: '13px', lineHeight: '1.5' }}>{c.body}</p>
                  <button
                    onClick={() => {
                      setReplyingTo(replyingTo === c.id ? null : c.id)
                      setReplyBody('')
                    }}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#475569', fontSize: '12px', padding: 0,
                    }}
                  >
                    ↩ Reply
                  </button>
                </div>

                {/* Replies */}
                {repliesFor(c.id).map((r) => (
                  <div
                    key={r.id}
                    style={{
                      marginTop: '8px',
                      marginLeft: '16px',
                      paddingLeft: '12px',
                      borderLeft: '2px solid #1e2535',
                    }}
                  >
                    <span style={{ fontWeight: 600, color: '#cbd5e1', fontSize: '13px' }}>{r.name}</span>
                    <span style={{ color: '#475569', fontSize: '12px', marginLeft: '8px' }}>{timeAgo(r.created_at)}</span>
                    <p style={{ margin: '2px 0 0', color: '#94a3b8', fontSize: '13px', lineHeight: '1.5' }}>{r.body}</p>
                  </div>
                ))}

                {/* Reply form */}
                {replyingTo === c.id && (
                  <form
                    onSubmit={(e) => handleReply(e, c.id)}
                    style={{ display: 'flex', gap: '8px', marginTop: '8px', marginLeft: '16px', flexWrap: 'wrap' }}
                  >
                    <input
                      type="text"
                      placeholder="Your name"
                      value={replyName}
                      onChange={(e) => setReplyName(e.target.value)}
                      required
                      style={{ ...miniInput, width: '110px', flex: 'none' }}
                      onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
                      onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
                    />
                    <input
                      type="text"
                      placeholder="Write a reply…"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      required
                      style={miniInput}
                      onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
                      onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
                    />
                    <button
                      type="submit"
                      disabled={postingReply || !replyName.trim() || !replyBody.trim()}
                      style={{
                        background: '#6366f1', color: '#fff', border: 'none',
                        borderRadius: '6px', padding: '7px 12px', fontSize: '13px',
                        fontWeight: 600, cursor: postingReply ? 'not-allowed' : 'pointer',
                        opacity: !replyName.trim() || !replyBody.trim() ? 0.5 : 1,
                      }}
                    >
                      {postingReply ? '…' : 'Reply'}
                    </button>
                  </form>
                )}
              </div>
            ))}

            {/* New top-level comment form */}
            <form onSubmit={handleComment} style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Your name"
                value={commentName}
                onChange={(e) => setCommentName(e.target.value)}
                required
                style={{ ...miniInput, width: '120px', flex: 'none' }}
                onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
                onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
              />
              <input
                type="text"
                placeholder="Leave a comment…"
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                required
                style={miniInput}
                onFocus={(e) => (e.target.style.borderColor = '#6366f1')}
                onBlur={(e) => (e.target.style.borderColor = '#1e2535')}
              />
              <button
                type="submit"
                disabled={posting || !commentName.trim() || !commentBody.trim()}
                style={{
                  background: '#6366f1', color: '#fff', border: 'none',
                  borderRadius: '6px', padding: '7px 14px', fontSize: '13px',
                  fontWeight: 600, cursor: posting ? 'not-allowed' : 'pointer',
                  opacity: !commentName.trim() || !commentBody.trim() ? 0.5 : 1,
                }}
              >
                {posting ? '…' : 'Post'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
