'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, CheckCircle2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

interface PostProps {
    post: {
        id: string
        user_id: string
        image_url: string
        caption: string
        created_at: string
        profiles: {
            username: string
            avatar_url: string
            is_verified?: boolean
        }
        likes_count: number
        has_liked: boolean
    }
}

export default function Post({ post }: PostProps) {
    const [liked, setLiked] = useState(post.has_liked)
    const [likesCount, setLikesCount] = useState(post.likes_count)
    const [isAnimating, setIsAnimating] = useState(false)
    const [showMenu, setShowMenu] = useState(false)
    const [user, setUser] = useState<any>(null)
    const supabaseClient = createClient()

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabaseClient.auth.getUser()
            setUser(user)
        }
        checkUser()
    }, [])

    const username = post.profiles?.username || 'user'
    const avatarUrl = post.profiles?.avatar_url

    const handleLike = async () => {
        if (!user) return
        setIsAnimating(true)
        setTimeout(() => setIsAnimating(false), 500)

        const newLikedState = !liked
        setLiked(newLikedState)
        setLikesCount(prev => newLikedState ? prev + 1 : prev - 1)

        if (newLikedState) {
            await supabaseClient.from('likes').insert({ post_id: post.id, user_id: user.id })
        } else {
            await supabaseClient.from('likes').delete().eq('post_id', post.id).eq('user_id', user.id)
        }
    }

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this post?')) return
        try {
            // 1. Delete from storage if it's a supabase URL
            if (post.image_url.includes('supabase.co')) {
                const pathParts = post.image_url.split('post-images/')
                if (pathParts.length > 1) {
                    const filePath = pathParts[1]
                    await supabaseClient.storage.from('post-images').remove([filePath])
                }
            }

            // 2. Delete from database
            const { error } = await supabaseClient.from('posts').delete().eq('id', post.id)
            if (error) throw error

            window.location.reload()
        } catch (err: any) {
            alert('Delete failed: ' + err.message)
        }
    }

    return (
        <article className="w-full max-w-[470px] bg-white dark:bg-black mb-4 md:mb-8 md:rounded-lg md:shadow-sm border-y md:border border-zinc-200 dark:border-zinc-800 transition-all">
            {/* Post Header */}
            <div className="flex items-center justify-between py-3 px-3">
                <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600">
                        <div className="w-full h-full rounded-full border border-white dark:border-black overflow-hidden bg-zinc-100 flex items-center justify-center">
                            {avatarUrl ? (
                                <img src={avatarUrl} alt={username} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-[10px] font-bold uppercase">{username[0]}</span>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="text-[13px] md:text-sm font-semibold hover:text-zinc-500 cursor-pointer tracking-tight">{username}</span>
                        <CheckCircle2 size={12} className="text-sky-500 fill-sky-500 text-white" />
                    </div>
                </div>
                <button
                    onClick={() => setShowMenu(true)}
                    className="hover:text-zinc-500 pr-1 transition-colors"
                >
                    <MoreHorizontal size={24} strokeWidth={1.5} />
                </button>
            </div>

            {/* Post Image */}
            <div
                className="relative aspect-square w-full md:rounded-sm overflow-hidden md:border md:border-zinc-200 md:dark:border-zinc-800 cursor-pointer bg-zinc-50"
                onDoubleClick={!liked ? handleLike : undefined}
            >
                <img
                    src={post.image_url}
                    alt={post.caption || "Post image"}
                    className="w-full h-full object-cover"
                />
                {isAnimating && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <Heart size={80} fill="white" className="text-white animate-ping opacity-75" />
                    </div>
                )}
            </div>

            {/* Post Actions */}
            <div className="flex items-center justify-between py-3 px-3">
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleLike}
                        className={cn(
                            "transition-transform active:scale-125",
                            liked ? "text-red-500" : "hover:text-zinc-500"
                        )}
                    >
                        <Heart size={28} fill={liked ? "currentColor" : "none"} strokeWidth={liked ? 0 : 2} />
                    </button>
                    <button className="hover:text-zinc-500 transition-transform active:scale-125">
                        <MessageCircle size={28} />
                    </button>
                    <button className="hover:text-zinc-500 transition-transform active:scale-125">
                        <Send size={28} />
                    </button>
                </div>
                <button className="hover:text-zinc-500 transition-transform active:scale-125">
                    <Bookmark size={28} />
                </button>
            </div>

            {/* Post Content */}
            <div className="space-y-1 px-3 md:px-4 pb-4">
                <p className="text-[13px] md:text-sm font-bold tracking-tight">{likesCount.toLocaleString()} {likesCount === 1 ? 'like' : 'likes'}</p>
                <div className="text-[13px] md:text-sm leading-relaxed">
                    <span className="font-bold mr-1.5 hover:underline cursor-pointer">{username}</span>
                    <span className="whitespace-pre-wrap">{post.caption}</span>
                </div>
                {post.created_at && (
                    <p className="text-[10px] text-zinc-400 uppercase tracking-tighter pt-1">
                        {new Date(post.created_at).toLocaleDateString()}
                    </p>
                )}
            </div>

            {/* Post Options Menu Overlay */}
            {showMenu && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowMenu(false)}>
                    <div className="w-full max-w-[400px] bg-white dark:bg-zinc-900 rounded-xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex flex-col">
                            {user?.id === post.user_id && (
                                <button
                                    onClick={handleDelete}
                                    className="w-full py-4 text-red-500 font-bold border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    Delete
                                </button>
                            )}
                            <button className="w-full py-4 text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                                Add to favorites
                            </button>
                            <button className="w-full py-4 text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                                Go to post
                            </button>
                            <button className="w-full py-4 text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                                Share to...
                            </button>
                            <button className="w-full py-4 text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
                                Copy link
                            </button>
                            <button
                                onClick={() => setShowMenu(false)}
                                className="w-full py-4 text-zinc-900 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </article>
    )
}

