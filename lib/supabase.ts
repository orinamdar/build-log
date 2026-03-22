import { createClient } from '@supabase/supabase-js'

export type BuildLog = {
  id: string
  name: string
  description: string
  project_link: string | null
  created_at: string
  comment_count?: number
  reaction_counts?: Record<string, number>
}

export type Comment = {
  id: string
  post_id: string
  name: string
  body: string
  created_at: string
  parent_id: string | null
}

export type Reaction = {
  id: string
  post_id: string
  emoji: string
  created_at: string
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
