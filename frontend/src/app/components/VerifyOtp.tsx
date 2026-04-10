"use client";
import { useAppData, user_service } from '@/context/AppContext';
import axios from 'axios';
import Cookies from 'js-cookie';
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'
import { redirect, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'
import Loading from './Loading';
import { toast } from 'react-hot-toast/headless';

const VerifyOtp = () => {
    const {isAuth,setIsAuth,setUser,loading: userLoading,fetchChats,fetchUsers} = useAppData();
    const [loading, setLoading] = useState(false);
    const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
    const [error,setError] = useState<string>("");
    const [resendLoading,setResendLoading] = useState<boolean>(false);
    const [timer, setTimer] = useState(60)
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const router = useRouter();

    const searchParams = useSearchParams()
    const email = searchParams.get("email") || "";

    useEffect(()=>{
        if(timer>0){
            const interval = setInterval(()=>{
                setTimer((prev)=>prev-1)
            }, 1000)
            return () => clearInterval(interval)
        }
    },[timer]);

    const handleInputChange = (index:number,value:string):void =>{
        if(value.length > 1) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError("");
        if(value && index < 5){
            inputRefs.current[index+1]?.focus();
        }
    };

    const handleKeyDown = (index:number,e:React.KeyboardEvent<HTMLElement>):void=>{
        if(e.key === "Backspace" && !otp[index] && index > 0){
            inputRefs.current[index-1]?.focus();
        }
    };

    const handlePaste = (e:React.ClipboardEvent<HTMLInputElement>):void =>{
        e.preventDefault();
        const pastedData = e.clipboardData.getData("Text");
        const digits = pastedData.replace(/\D/g,"").slice(0,6);
        if(digits.length === 6){
            const newOtp = digits.split("");
            setOtp(newOtp);
            inputRefs.current[5]?.focus();
        }
    };

    const handleSubmit = async(e: React.FormEvent<HTMLFormElement>)=>{
        e.preventDefault();
        const otpString = otp.join("");
        if(otpString.length < 6){
            setError("Please enter a valid 6 digit OTP");
            return;
        }
        setError("");
        setLoading(true);

        try {
            const {data} = await axios.post(`${user_service}/api/v1/verify`,{email,otp:otpString});
            toast.success(data.message);
            Cookies.set("token",data.token,{expires:15,secure:false,path:"/"});
            setOtp(["","","","","",""]);
            inputRefs.current[0]?.focus();
            setUser(data.user);
            setIsAuth(true);
            fetchChats();
            fetchUsers();
        } catch (error) {
            setError("Invalid OTP. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const handleResentOtp = async()=>{
        setResendLoading(true);
        setError("");
        try {
            const {data} = await axios.post(`${user_service}/api/v1/login`,{email});
            toast.success(data.message);
            setTimer(60);
        } catch (error) {
            setError("Failed to resend OTP. Please try again.");
        } finally {
            setResendLoading(false);
        }
    };

    if(userLoading) return <Loading/>;
    if(isAuth) redirect("/chat");

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-5 shadow-lg shadow-blue-600/30">
                        <ShieldCheck className="w-8 h-8 text-white"/>
                    </div>
                    <h1 className="text-2xl font-bold text-white">Check your email</h1>
                    <p className="text-gray-500 text-sm mt-2">
                        We sent a 6-digit code to
                    </p>
                    <p className="text-blue-400 text-sm font-medium mt-0.5">{email}</p>
                </div>

                {/* Card */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* OTP inputs */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-3 text-center">
                                Enter verification code
                            </label>
                            <div className="flex justify-center gap-2">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength={1}
                                        inputMode="numeric"
                                        className={`w-11 h-12 text-center text-lg font-bold rounded-xl bg-gray-800 border-2 text-white transition-colors focus:outline-none focus:border-blue-500 ${
                                            error ? "border-red-500/50" : digit ? "border-blue-500/50" : "border-gray-700"
                                        }`}
                                        value={digit}
                                        onChange={(e)=>handleInputChange(index, e.target.value)}
                                        onKeyDown={(e)=>handleKeyDown(index, e)}
                                        onPaste={index===0 ? handlePaste : undefined}
                                        ref={(el:HTMLInputElement | null)=>{inputRefs.current[index]=el;}}
                                    />
                                ))}
                            </div>
                            {error && (
                                <p className="text-red-400 text-xs mt-2 text-center">{error}</p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.join("").length < 6}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin"/>
                                    Verifying...
                                </>
                            ) : (
                                <>
                                    Verify & Sign in
                                    <ArrowRight className="w-4 h-4"/>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-4 text-center">
                        {timer > 0 ? (
                            <p className="text-xs text-gray-600">
                                Resend code in <span className="text-gray-400 font-medium">{timer}s</span>
                            </p>
                        ) : (
                            <button
                                className="text-xs text-blue-400 hover:text-blue-300 font-medium disabled:opacity-50 transition-colors"
                                disabled={resendLoading}
                                onClick={handleResentOtp}
                            >
                                {resendLoading ? "Sending..." : "Resend code"}
                            </button>
                        )}
                    </div>
                </div>

                <button
                    onClick={() => router.push("/login")}
                    className="flex items-center gap-2 text-xs text-gray-600 hover:text-gray-400 transition-colors mx-auto mt-5"
                >
                    <ArrowLeft className="w-3.5 h-3.5"/>
                    Back to login
                </button>
            </div>
        </div>
    )
}

export default VerifyOtp
