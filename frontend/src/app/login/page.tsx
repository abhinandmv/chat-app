"use client";
import { useAppData, user_service } from '@/context/AppContext';
import axios from 'axios';
import { ArrowRight, Loader2, Mail } from 'lucide-react'
import { redirect, useRouter } from 'next/navigation';
import React, { useState } from 'react'
import Loading from '../components/Loading';
import toast from 'react-hot-toast';

const LoginPage = () => {
    const [email, setEmail] = useState<string>("");
    const [loading,setLoading] = useState<boolean>(false);
    const router = useRouter();

    const {isAuth,loading:userLoading} = useAppData();

    const handleSubmit = async(e: React.FormEvent<HTMLFormElement>)
    :Promise<void> => {
        e.preventDefault();
        setLoading(true);
        try {
            const {data} = await axios.post(`${user_service}/api/v1/login`,{email});
            toast.success(data.message);
            router.push(`/verify?email=${email}`);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.message || 'An error occurred');
            } else {
                toast.error('An unexpected error occurred');
            }
        } finally{
            setLoading(false);
        }
    }

    if(userLoading) return <Loading/>;
    if(isAuth) return redirect("/chat");

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-5 shadow-lg shadow-blue-600/30">
                        <Mail className="w-8 h-8 text-white"/>
                    </div>
                    <h1 className="text-2xl font-bold text-white">Welcome back</h1>
                    <p className="text-gray-500 text-sm mt-2">Enter your email to sign in</p>
                </div>

                {/* Card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-2">
                                Email address
                            </label>
                            <input
                                type="email"
                                id="email"
                                className="w-full px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin"/>
                                    Sending code...
                                </>
                            ) : (
                                <>
                                    Continue
                                    <ArrowRight className="w-4 h-4"/>
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-gray-600 mt-6">
                    We&apos;ll send a one-time code to your email
                </p>
            </div>
        </div>
    )
}

export default LoginPage
