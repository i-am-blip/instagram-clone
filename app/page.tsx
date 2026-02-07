'use client'

import { useEffect, useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Feed from '@/components/feed/Feed'
import AuthForm from '@/components/auth/AuthForm'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'
import Image from 'next/image'

export default function Home() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
            setLoading(false)
        }
        getUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [])

    if (loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-black">
                <Loader2 className="animate-spin text-zinc-300" size={48} />
            </div>
        )
    }

    if (!user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black p-4">
                <AuthForm />
            </div>
        )
    }

    return (
        <div className="flex flex-col md:flex-row min-h-screen bg-white dark:bg-black transition-colors duration-300">
            {/* Navigation Sidebar */}
            <Sidebar />

            {/* Main Content Area */}
            <main className="flex-1 transition-all duration-300 
                md:pl-20 xl:pl-64 
                pb-[54px] md:pb-0 
                pt-[60px] md:pt-0 
                flex justify-center"
            >
                <div className="flex flex-col md:flex-row w-full max-w-[935px] px-0 md:px-4 gap-8">

                    {/* Feed Column (Mobile: Full width, Desktop: 3/4ish) */}
                    <div className="w-full md:flex-1 max-w-[630px] mx-auto py-4 md:py-8">
                        <Feed />
                    </div>

                    {/* Suggestions Sidebar (Hidden on mobile/tablet, visible on desktop) */}
                    <div className="hidden lg:block w-[320px] pt-10 shrink-0">
                        <div className="sticky top-10">
                            {/* User Profile Summary */}
                            <div className="flex items-center justify-between mb-4 px-1">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 dark:border-zinc-800">
                                        <div className="w-full h-full bg-gradient-to-tr from-yellow-400 to-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold lowercase">{user.email?.split('@')[0] || 'user'}</p>
                                        <p className="text-sm text-zinc-500">Instagram User</p>
                                    </div>
                                </div>
                                <button className="text-sky-500 text-xs font-bold hover:text-sky-600">Switch</button>
                            </div>

                            {/* Suggestions Header */}
                            <div className="flex items-center justify-between py-2 px-1">
                                <span className="text-sm font-bold text-zinc-500">Suggested for you</span>
                                <button className="text-xs font-bold hover:opacity-50">See All</button>
                            </div>

                            {/* Suggestion List */}
                            <div className="space-y-3 mt-4">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex items-center justify-between px-1">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 dark:border-zinc-800">
                                                <Image src={`https://i.pravatar.cc/150?u=${i + 10}`} alt="suggested" width={32} height={32} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold lowercase">suggested_user_{i}</p>
                                                <p className="text-[12px] text-zinc-500">Followed by some_user + {i + 2} more</p>
                                            </div>
                                        </div>
                                        <button className="text-sky-500 text-xs font-bold hover:text-sky-600">Follow</button>
                                    </div>
                                ))}
                            </div>

                            {/* Footer Links */}
                            <div className="mt-10 px-1">
                                <p className="text-[12px] text-zinc-300 uppercase tracking-tight flex flex-wrap gap-x-2">
                                    <span>About</span><span>Help</span><span>Press</span><span>API</span><span>Jobs</span><span>Privacy</span><span>Terms</span>
                                </p>
                                <p className="text-[12px] text-zinc-300 uppercase tracking-tight mt-4">
                                    © 2024 Instagram from Meta
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
