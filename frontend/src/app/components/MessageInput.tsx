import { Loader2, Paperclip, Send, X } from 'lucide-react';
import React, { useState } from 'react';

interface MessageInputProps{
    selectedUser:string | null;
    message:string;
    setMessage: (message:string)=>void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    handleMessageSend: (e:any , imageFile?:File|null)=>void;
}

const MessageInput = ({
    selectedUser,
    message,
    setMessage,
    handleMessageSend,
}: MessageInputProps) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleSubmit = async(e:any)=>{
        e.preventDefault();
        if(!message.trim() && !imageFile) return;
        setIsUploading(true);
        await handleMessageSend(e, imageFile);
        setImageFile(null);
        setIsUploading(false);
    }

    if(!selectedUser) return null;

  return (
    <form onSubmit={handleSubmit} className="shrink-0 flex flex-col gap-2 pt-2 border-t border-gray-700/50">
        {/* Image preview */}
        {imageFile && (
            <div className="relative w-fit ml-1">
                <img
                    src={URL.createObjectURL(imageFile)}
                    alt="preview"
                    className="w-20 h-20 object-cover rounded-xl border border-gray-600"
                />
                <button
                    type="button"
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gray-900 border border-gray-600 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                    onClick={()=>setImageFile(null)}
                >
                    <X className="w-3 h-3 text-white"/>
                </button>
            </div>
        )}

        <div className="flex items-center gap-2">
            <label className="shrink-0 cursor-pointer w-9 h-9 flex items-center justify-center bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors border border-gray-700">
                <Paperclip size={16} className="text-gray-400"/>
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e)=>{
                        const file = e.target.files?.[0];
                        if(file && file.type.startsWith("image/")){
                            setImageFile(file);
                        }
                    }}
                />
            </label>

            <input
                type="text"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder={imageFile ? "Add a caption..." : "Type a message..."}
                value={message}
                onChange={(e)=>setMessage(e.target.value)}
            />

            <button
                type="submit"
                disabled={(!imageFile && !message.trim()) || isUploading}
                className="shrink-0 w-9 h-9 flex items-center justify-center bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
                {isUploading
                    ? <Loader2 className="w-4 h-4 text-white animate-spin"/>
                    : <Send className="w-4 h-4 text-white"/>
                }
            </button>
        </div>
    </form>
  )
}

export default MessageInput
