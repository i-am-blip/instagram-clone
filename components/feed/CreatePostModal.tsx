'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { X, Image as ImageIcon, Loader2 } from 'lucide-react'

export default function CreatePostModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    const [file, setFile] = useState<File | null>(null)
    const [caption, setCaption] = useState('')
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    if (!isOpen) return null

    const handleUpload = async () => {
        if (!file) return
        setLoading(true)

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            // 1. Upload image to Supabase Storage
            // Using 'posts' as a more standard bucket name
            const fileExt = file.name.split('.').pop()
            const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
            const filePath = `${user.id}/${fileName}`

            console.log('Uploading to bucket: post-images, path:', filePath)

            const { error: uploadError } = await supabase.storage
                .from('post-images')
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false
                })

            if (uploadError) {
                console.error('Upload Error:', uploadError)
                throw new Error(`Upload failed: ${uploadError.message}. Make sure you have a bucket named 'post-images' with public access in your Supabase dashboard.`)
            }

            // 2. Get public URL
            const { data } = supabase.storage
                .from('post-images')
                .getPublicUrl(filePath)

            const publicUrl = data.publicUrl

            // 3. Create post record in DB
            const { data: dbData, error: dbError } = await supabase
                .from('posts')
                .insert({
                    user_id: user.id,
                    image_url: publicUrl,
                    caption,
                })
                .select()

            console.log('Post Insert Result:', { dbData, dbError })

            if (dbError) {
                console.error('DB Error:', dbError)
                throw dbError
            }

            setFile(null)
            setCaption('')
            onClose()
            window.location.reload()
        } catch (error: any) {
            console.error('Post creation error:', error)
            alert(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-xl overflow-hidden shadow-xl">
                <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
                    <button onClick={onClose}><X size={24} /></button>
                    <h2 className="font-semibold">Create New Post</h2>
                    <button
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className="text-sky-500 font-semibold hover:text-sky-600 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" size={20} /> : 'Share'}
                    </button>
                </div>

                <div className="flex flex-col md:flex-row h-[400px]">
                    <div className="flex-1 flex items-center justify-center bg-zinc-50 dark:bg-black border-r border-zinc-200 dark:border-zinc-800">
                        {file ? (
                            <div className="relative w-full h-full">
                                <img
                                    src={URL.createObjectURL(file)}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-4 text-zinc-500">
                                <ImageIcon size={64} />
                                <span className="text-lg">Select from computer</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                />
                            </label>
                        )}
                    </div>
                    <div className="w-full md:w-64 p-4">
                        <textarea
                            placeholder="Write a caption..."
                            className="w-full h-32 bg-transparent resize-none focus:outline-none text-sm"
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
