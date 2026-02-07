'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Loader2, AlertCircle } from 'lucide-react'

export default function AuthForm() {
    const [isLogin, setIsLogin] = useState(true)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [username, setUsername] = useState('')
    const [fullName, setFullName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (error) {
                    if (error.message === 'Invalid login credentials') {
                        throw new Error('Incorrect email or password. Please try again or sign up if you don\'t have an account.')
                    }
                    throw error
                }
            } else {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            username,
                            full_name: fullName,
                        },
                    },
                })
                if (error) throw error
                setError('Success! Check your email for the confirmation link before logging in.')
                return
            }
            router.refresh()
            // Give it a small delay to allow session to propagate
            setTimeout(() => router.push('/'), 500)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-center w-full max-w-[350px] space-y-3">
            <div className="flex flex-col items-center w-full p-10 bg-white md:border md:border-zinc-200 dark:bg-black md:dark:border-zinc-800 rounded-sm">
                <h1 className="mb-8 text-4xl font-bold font-serif italic tracking-tight">Instagram</h1>

                <form onSubmit={handleAuth} className="flex flex-col w-full gap-2">
                    {!isLogin && (
                        <>
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-[3px] focus:outline-none focus:border-zinc-400 dark:bg-zinc-900 dark:border-zinc-800"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                className="px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-[3px] focus:outline-none focus:border-zinc-400 dark:bg-zinc-900 dark:border-zinc-800"
                            />
                        </>
                    )}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-[3px] focus:outline-none focus:border-zinc-400 dark:bg-zinc-900 dark:border-zinc-800"
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="px-3 py-2 text-xs bg-zinc-50 border border-zinc-200 rounded-[3px] focus:outline-none focus:border-zinc-400 dark:bg-zinc-900 dark:border-zinc-800"
                        required
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="py-1.5 mt-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 disabled:opacity-50 flex justify-center items-center"
                    >
                        {loading ? <Loader2 className="animate-spin h-5 w-5" /> : isLogin ? 'Log In' : 'Sign Up'}
                    </button>

                    <div className="flex items-center w-full my-4">
                        <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800"></div>
                        <span className="px-4 text-[13px] font-semibold text-zinc-400 uppercase">OR</span>
                        <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-800"></div>
                    </div>

                    <button type="button" className="text-[#385185] text-sm font-semibold hover:underline">
                        Log in with Facebook
                    </button>

                    {isLogin && (
                        <button type="button" className="text-[12px] text-[#385185] mt-3">
                            Forgot password?
                        </button>
                    )}
                </form>

                {error && (
                    <div className={cn(
                        "mt-6 flex flex-col gap-2 items-center text-sm text-center px-4",
                        error.includes('Success') ? "text-green-600" : "text-red-500"
                    )}>
                        {!error.includes('Success') && <AlertCircle size={16} className="shrink-0" />}
                        <p className="font-medium">{error}</p>
                        {error.includes('Success') && (
                            <p className="text-[12px] text-zinc-500 mt-1 italic">
                                Note: Please open the link on this computer. Mobile links won't work for localhost.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <div className="w-full bg-white md:border md:border-zinc-200 dark:bg-black md:dark:border-zinc-800 p-6 text-center rounded-sm">
                <p className="text-sm">
                    {isLogin ? "Don't have an account?" : "Have an account?"}{' '}
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin)
                            setError(null)
                        }}
                        className="font-semibold text-sky-500"
                    >
                        {isLogin ? 'Sign up' : 'Log in'}
                    </button>
                </p>
            </div>

            <div className="flex flex-col items-center space-y-4 pt-2">
                <p className="text-sm">Get the app.</p>
                <div className="flex gap-2">
                    <div className="h-10 w-32 bg-black rounded-md flex items-center justify-center text-white text-[10px] space-x-1 border border-zinc-800">
                        <div className="w-6 h-6 bg-white rounded-full"></div>
                        <div className="flex flex-col">
                            <span>Get it on</span>
                            <span className="font-bold text-[12px]">Google Play</span>
                        </div>
                    </div>
                    <div className="h-10 w-32 bg-black rounded-md flex items-center justify-center text-white text-[10px] space-x-1 border border-zinc-800">
                        <div className="w-6 h-6 bg-white rounded-full"></div>
                        <div className="flex flex-col">
                            <span>Download on the</span>
                            <span className="font-bold text-[12px]">App Store</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ')
}
