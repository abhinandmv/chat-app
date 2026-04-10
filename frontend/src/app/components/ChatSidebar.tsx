import { User } from '@/context/AppContext';
import { LogOut, MessageCircle, Plus, Search, UserCircle, X } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react'

interface ChatSidebarProps{
    sidebarOpen:boolean;
    setSidebarOpen: (open:boolean)=>void;
    showAllUsers:boolean;
    setShowAllUsers: (show:boolean | ((prev: boolean) => boolean))=>void;
    users:User[] | null;
    loggedInUser:User | null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    chats:any[] | null;
    selectedUser:string | null;
    setSelectedUser:(userId:string | null)=>void;
    handleLogout:() => void;
    createChat:(user:User)=> void;
    onlineUsers:string[];
}

const ChatSidebar = ({sidebarOpen,setShowAllUsers,setSidebarOpen,showAllUsers,users,loggedInUser,chats,selectedUser,handleLogout,setSelectedUser,createChat,onlineUsers}:ChatSidebarProps) => {
  const [searchQuery , setSearchQuery] = useState("");
  return (
    <aside className={`fixed z-20 sm:static top-0 left-0 h-screen w-80 bg-gray-900 border-r border-gray-800 transform
    ${sidebarOpen? "translate-x-0":"-translate-x-full"} sm:translate-x-0 transition-transform duration-300 flex flex-col`}>

        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-800">
            <div className="sm:hidden flex justify-end mb-3">
                <button onClick={()=> setSidebarOpen(false)} className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors">
                    <X className="w-4 h-4 text-gray-400"/>
                </button>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600 rounded-lg">
                        <MessageCircle className="w-4 h-4 text-white"/>
                    </div>
                    <h2 className="text-base font-semibold text-white">
                        {showAllUsers ? "New Chat" : "Messages"}
                    </h2>
                </div>
                <button
                    className={`p-2 rounded-lg transition-colors ${showAllUsers ? 'bg-gray-700 hover:bg-gray-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                    onClick={()=>setShowAllUsers((prev)=>!prev)}
                >
                    {showAllUsers ? (
                        <X className="w-4 h-4 text-white"/>
                    ) : (
                        <Plus className="w-4 h-4 text-white"/>
                    )}
                </button>
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col px-3 py-3 gap-2">
            {showAllUsers ? (
                <div className="flex flex-col gap-3 h-full">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    {/* User list */}
                    <div className="overflow-y-auto flex-1 pb-2 space-y-1 sidebar-scroll">
                        {users?.filter((u)=>u._id !== loggedInUser?._id && u.name.toLowerCase().includes(searchQuery.toLowerCase())).map((u)=>(
                            <button
                                key={u._id}
                                className="w-full text-left p-3 rounded-xl hover:bg-gray-800 transition-colors flex items-center gap-3"
                                onClick={()=>createChat(u)}
                            >
                                <div className="relative shrink-0">
                                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                                        <UserCircle className="w-6 h-6 text-gray-400"/>
                                    </div>
                                    {onlineUsers.includes(u._id) && (
                                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-gray-900"/>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm text-white truncate">{u.name}</p>
                                    <p className={`text-xs mt-0.5 ${onlineUsers.includes(u._id) ? "text-green-500" : "text-gray-500"}`}>
                                        {onlineUsers.includes(u._id) ? "Online" : "Offline"}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                chats && chats.length > 0 ? (
                    <div className="overflow-y-auto flex-1 pb-2 space-y-1 sidebar-scroll">
                        {chats.map((chat)=>{
                            const latestMessage = chat.chat.latestMessage;
                            const isSelected = selectedUser === chat.chat._id;
                            const isSentByMe = latestMessage?.sender === loggedInUser?._id;
                            const unseenCount = chat.chat.unseenCount || 0;
                            return (
                                <button
                                    key={chat.chat._id}
                                    onClick={()=>{
                                        setSelectedUser(chat.chat._id);
                                        setSidebarOpen(false);
                                    }}
                                    className={`w-full text-left p-3 rounded-xl transition-colors ${
                                        isSelected
                                            ? "bg-blue-600"
                                            : "hover:bg-gray-800"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="relative shrink-0">
                                            <div className="w-11 h-11 rounded-full bg-gray-700 flex items-center justify-center">
                                                <UserCircle className="w-6 h-6 text-gray-400"/>
                                            </div>
                                            {onlineUsers.includes(chat.user._id) && (
                                                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-gray-900"/>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <span className={`font-semibold text-sm truncate ${isSelected ? "text-white" : "text-gray-200"}`}>
                                                    {chat.user.name}
                                                </span>
                                                {unseenCount > 0 && (
                                                    <span className="bg-blue-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 shrink-0">
                                                        {unseenCount > 99 ? "99+" : unseenCount}
                                                    </span>
                                                )}
                                            </div>
                                            {latestMessage && (
                                                <p className={`text-xs truncate ${isSelected ? "text-blue-100" : "text-gray-500"}`}>
                                                    {isSentByMe && <span className="mr-1">You:</span>}
                                                    {latestMessage.text}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center flex-1 text-center gap-3">
                        <div className="p-4 bg-gray-800 rounded-full">
                            <MessageCircle className="w-7 h-7 text-gray-500"/>
                        </div>
                        <div>
                            <p className="text-gray-300 font-medium text-sm">No conversations yet</p>
                            <p className="text-xs text-gray-500 mt-1">Press <span className="text-blue-400">+</span> to start a new chat</p>
                        </div>
                    </div>
                )
            )}
        </div>

        {/* Footer */}
        <div className="px-3 py-3 border-t border-gray-800 space-y-1">
            <Link
                href="/profile"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-800 transition-colors"
            >
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
                    <UserCircle className="w-4 h-4 text-gray-300"/>
                </div>
                <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-200 truncate">{loggedInUser?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{loggedInUser?.email}</p>
                </div>
            </Link>
            <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-500/10 transition-colors group"
            >
                <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
                    <LogOut className="w-4 h-4 text-red-400"/>
                </div>
                <span className="text-sm font-medium text-red-400">Logout</span>
            </button>
        </div>
    </aside>
  )
}

export default ChatSidebar
