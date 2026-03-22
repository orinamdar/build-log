import { supabase, BuildLog } from '@/lib/supabase'
import Feed from '@/components/Feed'

export const revalidate = 0

async function getPosts(): Promise<BuildLog[]> {
  const { data, error } = await supabase
    .from('build_logs')
    .select('*, comments(count), reactions(emoji)')
    .order('created_at', { ascending: false })

  if (error) return []

  return (data as any[]).map((row) => {
    const reaction_counts: Record<string, number> = {}
    for (const r of row.reactions ?? []) {
      reaction_counts[r.emoji] = (reaction_counts[r.emoji] ?? 0) + 1
    }
    return {
      ...row,
      comment_count: row.comments?.[0]?.count ?? 0,
      reaction_counts,
    }
  }) as BuildLog[]
}

export default async function Page() {
  const posts = await getPosts()

  return (
    <main style={{ maxWidth: '640px', margin: '0 auto', padding: '48px 16px 80px' }}>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <span style={{ fontSize: '24px' }}>🚀</span>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#f1f5f9' }}>
            Build Log
          </h1>
        </div>
        <p style={{ margin: 0, color: '#475569', fontSize: '15px' }}>
          A public wall where builders post what they shipped.
        </p>
      </div>

      <Feed initialPosts={posts} />
    </main>
  )
}
