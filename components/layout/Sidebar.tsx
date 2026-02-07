'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Home, Search, Compass, Film, MessageCircle, Heart, PlusSquare, User, Menu, LogOut, Instagram } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import CreatePostModal from '@/components/feed/CreatePostModal'

const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Search, label: 'Search', href: '/search', hideOnMobile: false },
    { icon: Compass, label: 'Explore', href: '/explore', hideOnMobile: true },
    { icon: Film, label: 'Reels', href: '/reels', hideOnMobile: false },
    { icon: PlusSquare, label: 'Create', href: '#', isCreate: true },
    { icon: MessageCircle, label: 'Messages', href: '/messages', hideOnMobile: true },
    { icon: Heart, label: 'Notifications', href: '/notifications', hideOnMobile: true },
    { icon: User, label: 'Profile', href: '/profile' },
]

export default function Sidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const supabase = createClient()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.refresh()
        router.push('/')
    }

    const [isMenuOpen, setIsMenuOpen] = useState(false)

    return (
        <>
            {/* Desktop Left Sidebar */}
            <div className="hidden md:flex fixed left-0 top-0 h-screen w-20 xl:w-64 border-r border-zinc-200 bg-white px-3 py-8 dark:border-zinc-800 dark:bg-black flex-col transition-all z-40">
                <Link href="/" className="mb-10 flex items-center justify-center xl:justify-start xl:px-3">
                    <h1 className="text-2xl font-bold italic hidden xl:block font-serif tracking-tight">Instagram</h1>
                    <div className="xl:hidden flex items-center justify-center">
                        <Instagram size={24} />
                    </div>
                </Link>

                <nav className="flex-1 flex flex-col items-center xl:items-stretch gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon
                        const isActive = pathname === item.href

                        if (item.isCreate) {
                            return (
                                <button
                                    key={item.label}
                                    onClick={() => setIsCreateOpen(true)}
                                    className="flex items-center gap-4 p-3 xl:px-3 xl:py-3 rounded-lg transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 group justify-center xl:justify-start w-full"
                                >
                                    <Icon size={24} className="group-hover:scale-110 transition-transform shrink-0" />
                                    <span className={cn(
                                        "text-base hidden xl:block",
                                        isActive ? "font-bold" : "font-normal"
                                    )}>{item.label}</span>
                                </button>
                            )
                        }

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="flex items-center gap-4 p-3 xl:px-3 xl:py-3 rounded-lg transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 group justify-center xl:justify-start w-full"
                            >
                                <Icon
                                    size={24}
                                    strokeWidth={isActive ? 3 : 2}
                                    className="group-hover:scale-110 transition-transform shrink-0"
                                />
                                <span className={cn(
                                    "text-base hidden xl:block",
                                    isActive ? "font-bold" : "font-normal"
                                )}>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>

                <div className="mt-auto space-y-2 w-full">
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-4 p-3 xl:px-3 xl:py-3 w-full rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 text-red-500 transition-colors justify-center xl:justify-start"
                    >
                        <LogOut size={24} className="shrink-0" />
                        <span className="text-base hidden xl:block font-medium">Log out</span>
                    </button>

                    <button className="flex items-center gap-4 p-3 xl:px-3 xl:py-3 w-full rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors justify-center xl:justify-start">
                        <Menu size={24} className="shrink-0" />
                        <span className="text-base hidden xl:block">More</span>
                    </button>
                </div>
            </div>

            {/* Mobile Bottom Navigation (Always shown on mobile for quick access) */}
            <div className="md:hidden fixed bottom-0 left-0 w-full h-[54px] bg-white dark:bg-black border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-around px-2 z-40">
                <Link href="/" className="p-2">
                    <Home size={28} strokeWidth={pathname === '/' ? 3 : 2} fill={pathname === '/' ? "currentColor" : "none"} />
                </Link>
                <Link href="/explore" className="p-2">
                    <Compass size={28} />
                </Link>
                <Link href="/reels" className="p-2">
                    <Film size={28} />
                </Link>
                <button onClick={() => setIsCreateOpen(true)} className="p-2">
                    <PlusSquare size={28} />
                </button>
                <Link href="/profile" className="p-2">
                    <div className="w-7 h-7 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100">
                        <div className="w-full h-full bg-gradient-to-tr from-yellow-400 to-purple-600" />
                    </div>
                </Link>
            </div>

            {/* Mobile Header (Top) */}
            <div className="md:hidden fixed top-0 left-0 w-full h-[60px] bg-white dark:bg-black border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-4 z-40">
                <Link href="/" className="shrink-0 italic font-serif font-bold text-2xl tracking-tighter">
                    Instagram
                </Link>

                <div className="flex items-center gap-2">
                    <Link href="/notifications" className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors">
                        <Heart size={26} />
                    </Link>
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors"
                    >
                        <Menu size={26} />
                    </button>
                </div>
            </div>

            {/* Mobile Sidebar Overlay (Hamburger Menu Content) */}
            {isMenuOpen && (
                <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setIsMenuOpen(false)}>
                    <div
                        className="absolute left-0 top-0 h-full w-[280px] bg-white dark:bg-black p-6 shadow-xl flex flex-col"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-8">
                            <span className="italic font-serif font-bold text-xl">Instagram</span>
                            <button onClick={() => setIsMenuOpen(false)} className="p-2">
                                <PlusSquare size={24} className="rotate-45" />
                            </button>
                        </div>

                        <nav className="flex-1 space-y-2">
                            {navItems.map((item) => {
                                const Icon = item.icon
                                const isActive = pathname === item.href
                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={cn(
                                            "flex items-center gap-4 p-3 rounded-lg transition-all",
                                            isActive ? "bg-zinc-100 dark:bg-zinc-900 font-bold" : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                                        )}
                                    >
                                        <Icon size={24} />
                                        <span className="text-base">{item.label}</span>
                                    </Link>
                                )
                            })}
                        </nav>

                        <div className="mt-auto pt-6 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                            <button
                                onClick={handleSignOut}
                                className="flex items-center gap-4 p-3 w-full rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                            >
                                <LogOut size={24} />
                                <span className="text-base font-medium">Log out</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <CreatePostModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
        </>
    )
}
