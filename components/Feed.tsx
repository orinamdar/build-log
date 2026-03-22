'use client'

import { useState } from 'react'
import { BuildLog } from '@/lib/supabase'
import PostForm from './PostForm'
import FeedCard from './FeedCard'

export default function Feed({ initialPosts }: { initialPosts: BuildLog[] }) {
  const [posts, setPosts] = useState<BuildLog[]>(initialPosts)

  function handlePosted(post: BuildLog) {
    setPosts((prev) => [post, ...prev])
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <PostForm onPosted={handlePosted} />

      {posts.length === 0 ? (
        <p style={{ color: '#475569', textAlign: 'center', padding: '40px 0', fontSize: '15px' }}>
          No posts yet. Be the first to ship something!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {posts.map((post) => (
            <FeedCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
