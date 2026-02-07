'use client'

import { useEffect, useState } from 'react'
import Post from './Post'
import { supabase } from '@/lib/supabase'
import { Loader2, ChevronRight } from 'lucide-react'

// Mock stories data for visuals
const MOCK_STORIES = [
    { username: 'your_story', avatar: null, isUser: true },
    { username: 'cristiano', avatar: 'https://i.pravatar.cc/150?u=1' },
    { username: 'leomessi', avatar: 'https://i.pravatar.cc/150?u=2' },
    { username: 'nike', avatar: 'https://i.pravatar.cc/150?u=3' },
    { username: 'badgalriri', avatar: 'https://i.pravatar.cc/150?u=4' },
    { username: 'natgeo', avatar: 'https://i.pravatar.cc/150?u=5' },
    { username: 'nasa', avatar: 'https://i.pravatar.cc/150?u=6' },
    { username: 'rocky', avatar: 'https://i.pravatar.cc/150?u=7' },
]

const MOCK_POSTS = [
    {
        id: 'mock-1',
        image_url: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=1000&auto=format&fit=crop',
        caption: 'Building something amazing with Next.js and Tailwind CSS! 🚀 #coding #webdev',
        created_at: new Date().toISOString(),
        profiles: { username: 'nextjs_dev', avatar_url: 'https://i.pravatar.cc/150?u=dev1' },
        likes_count: 1234,
        has_liked: false
    },
    {
        id: 'mock-2',
        image_url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1000&auto=format&fit=crop',
        caption: 'Morning coffee and code. The best way to start the day. ☕️💻',
        created_at: new Date().toISOString(),
        profiles: { username: 'coffee_coder', avatar_url: 'https://i.pravatar.cc/150?u=dev2' },
        likes_count: 856,
        has_liked: true
    }
]

export default function Feed() {
    const [posts, setPosts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        async function fetchData() {
            setLoading(true)
            const { data: { user: currentUser } } = await supabase.auth.getUser()
            setUser(currentUser)

            console.log('--- FEED FETCH START ---')
            const { data, error } = await supabase
                .from('posts')
                .select('*')
                .order('created_at', { ascending: false })

            console.log('Raw Posts Data:', data)
            if (error) console.error('Supabase Fetch Error:', error)

            if (data && data.length > 0) {
                const formattedPosts = data.map(post => ({
                    ...post,
                    // Fallback for profile info since we're fetching just posts
                    profiles: {
                        username: 'user_' + post.user_id.substring(0, 5),
                        avatar_url: null
                    },
                    likes_count: 0, // Simplified for now to ensure visibility
                    has_liked: false
                }))
                console.log('Formatted and setting to state:', formattedPosts)
                setPosts([...formattedPosts, ...MOCK_POSTS])
            } else {
                console.log('No posts in DB, showing only mock data')
                setPosts(MOCK_POSTS)
            }
            setLoading(false)
        }

        fetchData()
    }, [])

    if (loading) {
        return (
            <div className="flex flex-col gap-8 w-full items-center py-20">
                <Loader2 className="animate-spin text-zinc-300" size={32} />
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center w-full max-w-[630px] mx-auto">
            {/* Stories */}
            <div className="relative w-full mb-2 md:mb-6 flex items-center bg-white dark:bg-black py-4 md:py-0">
                <div className="w-full flex gap-3 md:gap-4 overflow-x-auto pb-1 scrollbar-hide px-4 md:px-0">
                    {MOCK_STORIES.map((story, i) => (
                        <div key={i} className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group">
                            <div className="w-[66px] h-[66px] md:w-[72px] md:h-[72px] rounded-full p-[2.5px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 transition-transform group-hover:scale-105">
                                <div className="w-full h-full rounded-full border-2 border-white dark:border-black overflow-hidden bg-zinc-100">
                                    {story.avatar ? (
                                        <img src={story.avatar} alt={story.username} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-zinc-200 text-zinc-400">
                                            {story.isUser ? '+' : story.username[0]}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <span className="text-[11px] md:text-[12px] w-[66px] md:w-[72px] truncate text-center lowercase tracking-tight text-zinc-600 dark:text-zinc-400">
                                {story.isUser ? 'Your story' : story.username}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Story Next Button (Desktop/Tablet) */}
                <button className="hidden md:flex absolute right-4 top-1/2 -translate-y-full w-6 h-6 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center shadow-lg border border-zinc-200 text-zinc-600 hover:bg-white transition-all z-10">
                    <ChevronRight size={16} strokeWidth={3} />
                </button>
            </div>

            {/* Posts */}
            <div className="w-full flex flex-col items-center">
                {posts.map((post) => (
                    <Post key={post.id} post={post} />
                ))}
            </div>
        </div>
    )
}

import { PlusSquare } from 'lucide-react'
