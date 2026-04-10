import { User } from '@/context/AppContext'
import { Menu, UserCircle } from 'lucide-react'
import React from 'react'

interface ChatHeaderProps{
    user:User | null;
    setSidebarOpen: (open:boolean)=>void;
    isTyping:boolean;
    onlineUsers:string[];
}

const ChatHeader = ({user,setSidebarOpen,isTyping,onlineUsers}:ChatHeaderProps) => {
    const isOnlineUser = user && onlineUsers.includes(user._id);
  return (
    <>
        {/* Mobile menu toggle */}
        <div className="sm:hidden fixed top-4 right-4 z-30">
            <button
                className="p-2.5 bg-gray-800 rounded-xl hover:bg-gray-700 transition-colors border border-gray-700"
                onClick={()=>setSidebarOpen(true)}
            >
                <Menu className="w-5 h-5 text-gray-300"/>
            </button>
        </div>

        {/* Chat header */}
        <div className="shrink-0 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-700/50 px-5 py-3.5 mb-3">
            <div className="flex items-center gap-3">
                {user ? (
                    <>
                        <div className="relative shrink-0">
                            <div className="w-11 h-11 rounded-full bg-gray-700 flex items-center justify-center">
                                <UserCircle className="w-7 h-7 text-gray-400"/>
                            </div>
                            {isOnlineUser && (
                                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-gray-800">
                                    <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-60"></span>
                                </span>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <h2 className="text-base font-semibold text-white truncate leading-tight">
                                {user.name}
                            </h2>
                            <div className="flex items-center gap-1.5 mt-0.5">
                                {isTyping ? (
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex gap-0.5">
                                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay:"0ms"}}></div>
                                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay:"150ms"}}></div>
                                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{animationDelay:"300ms"}}></div>
                                        </div>
                                        <span className="text-xs text-blue-400 font-medium">typing...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${isOnlineUser ? "bg-green-500" : "bg-gray-500"}`}></div>
                                        <span className={`text-xs font-medium ${isOnlineUser ? "text-green-400" : "text-gray-500"}`}>
                                            {isOnlineUser ? "Online" : "Offline"}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-gray-700/50 flex items-center justify-center">
                            <UserCircle className="w-7 h-7 text-gray-600"/>
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-gray-400">Select a conversation</h2>
                            <p className="text-xs text-gray-600 mt-0.5">Choose a chat from the sidebar</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </>
  )
}

export default ChatHeader
