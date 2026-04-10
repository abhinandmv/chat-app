import React, { useEffect, useMemo, useRef } from 'react'
import { Message } from '../chat/page';
import { User } from '@/context/AppContext';
import moment from 'moment';
import { Check, CheckCheck } from 'lucide-react';

interface ChatMessagesProps{
    selectedUser:string | null;
    messages:Message[] | null;
    loggedInUser: User | null;
}

const ChatMessages = ({
    selectedUser,
    messages,
    loggedInUser }: ChatMessagesProps) => {
    const bottomRef = useRef<HTMLDivElement>(null);

    const uniqueMessages = useMemo(()=>{
        if(!messages) return [];
        const seen = new Set();
        return messages.filter((message)=>{
            if(seen.has(message._id)){
                return false;
            }
            seen.add(message._id);
            return true;
        })
    },[messages]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [selectedUser, uniqueMessages]);

  return (
    <div className="flex-1 overflow-hidden">
        <div className="h-full max-h-[calc(100vh-215px)] overflow-y-auto px-2 py-2 space-y-1 custom-scroll">
            {!selectedUser ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-gray-400 font-medium text-sm">No conversation selected</p>
                        <p className="text-gray-600 text-xs mt-1">Pick a chat from the sidebar to start messaging</p>
                    </div>
                </div>
            ) : (
                <>
                    {uniqueMessages.map((e, i)=>{
                        const isSentByMe = e.sender === loggedInUser?._id;
                        const uniqueKey = `${e._id}-${i}`;
                        return (
                            <div
                                className={`flex flex-col gap-0.5 mt-1 ${isSentByMe ? "items-end" : "items-start"}`}
                                key={uniqueKey}
                            >
                                <div className={`rounded-2xl px-4 py-2.5 max-w-sm shadow-sm ${
                                    isSentByMe
                                        ? "bg-blue-600 text-white rounded-br-sm"
                                        : "bg-gray-800 text-gray-100 rounded-bl-sm border border-gray-700/50"
                                }`}>
                                    {e.messageType === "image" && e.image && (
                                        <div className="mb-1">
                                            <img
                                                src={e.image.url}
                                                alt="shared image"
                                                className="max-w-full h-auto rounded-xl"
                                            />
                                        </div>
                                    )}
                                    {e.text && <p className="text-sm leading-relaxed">{e.text}</p>}
                                </div>

                                <div className={`flex items-center gap-1 text-xs text-gray-500 ${isSentByMe ? "pr-1 flex-row-reverse" : "pl-1"}`}>
                                    <span>{moment(e.createdAt).format("hh:mm A")}</span>
                                    {isSentByMe && (
                                        e.seen
                                            ? <CheckCheck className="w-3.5 h-3.5 text-blue-400"/>
                                            : <Check className="w-3.5 h-3.5 text-gray-600"/>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={bottomRef} />
                </>
            )}
        </div>
    </div>
  )
}

export default ChatMessages
