/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useAppData, user_service } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import toast from 'react-hot-toast';
import Loading from '../components/Loading';
import { ArrowLeft, Check, Mail, Pencil, UserCircle, X } from 'lucide-react';

const ProfilePage = () => {
    const {user , isAuth,loading,setUser} = useAppData();
    const [isEdit, setIsEdit] = useState(false);
    const [name, setName] = useState<string | undefined>("");

    const router = useRouter();

    const editHandler=()=>{
        setIsEdit(!isEdit);
        setName(user?.name);
    };

    const submitHandler = async(e:any)=>{
        e.preventDefault();
        const token = Cookies.get("token");
        try {
            const {data} = await axios.post(`${user_service}/api/v1/update/user`,{name},{
                headers:{
                    Authorization:`Bearer ${token}`,
                }
            });
            Cookies.set("token",data.token,{
                expires:15,
                secure:false,
                path:"/",
            });
            toast.success(data.message);
            setUser(data.user);
            setIsEdit(false);
        }catch (error:any) {
            toast.error(error.response.data.message);
        }
    };

    useEffect(()=>{
        if(!isAuth && !loading){
            router.push("/login");
        }
    }, [isAuth, loading, router]);

    if(loading) return <Loading/>;

    return (
        <div className="min-h-screen bg-gray-950 p-4">
            <div className="max-w-md mx-auto pt-8">
                {/* Back button */}
                <button
                    onClick={()=>router.push("/chat")}
                    className="flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors mb-6 text-sm"
                >
                    <ArrowLeft className="w-4 h-4"/>
                    Back to chat
                </button>

                {/* Avatar section */}
                <div className="flex flex-col items-center mb-6">
                    <div className="relative mb-4">
                        <div className="w-24 h-24 rounded-full bg-gray-800 border-2 border-gray-700 flex items-center justify-center">
                            <UserCircle className="w-14 h-14 text-gray-500"/>
                        </div>
                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-950"></div>
                    </div>
                    <h1 className="text-xl font-bold text-white">{user?.name || "User"}</h1>
                    <p className="text-gray-500 text-sm mt-0.5">{user?.email}</p>
                </div>

                {/* Info card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-800">
                        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Account Info</h2>
                    </div>

                    {/* Display Name */}
                    <div className="px-5 py-4 border-b border-gray-800">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-gray-500 font-medium">Display Name</span>
                            {!isEdit && (
                                <button
                                    onClick={editHandler}
                                    className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                                >
                                    <Pencil className="w-3 h-3"/>
                                    Edit
                                </button>
                            )}
                        </div>

                        {isEdit ? (
                            <form onSubmit={submitHandler} className="flex items-center gap-2 mt-2">
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e=>setName(e.target.value)}
                                    className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
                                    autoFocus
                                />
                                <button
                                    type="submit"
                                    className="w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shrink-0"
                                >
                                    <Check className="w-4 h-4 text-white"/>
                                </button>
                                <button
                                    type="button"
                                    onClick={editHandler}
                                    className="w-8 h-8 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors shrink-0"
                                >
                                    <X className="w-4 h-4 text-white"/>
                                </button>
                            </form>
                        ) : (
                            <p className="text-white font-medium text-sm mt-1">{user?.name || "Not set"}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div className="px-5 py-4">
                        <span className="text-xs text-gray-500 font-medium block mb-1">Email Address</span>
                        <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-500 shrink-0"/>
                            <p className="text-white font-medium text-sm">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProfilePage
