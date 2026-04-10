import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import TryCatch from '../config/TryCatch.js';
import type { AuthenticatedRequest } from '../middlewares/isAuth.js';
import { User } from '../models/User.js';
import { publishToQueue } from '../config/rabbitmq.js';
import redis from '../config/redis.js';

dotenv.config();

export const loginUser = TryCatch(async (req, res) => {
    const { email } = req.body;

    if(!email){
        res.status(400).json({ message: "Email is required" });
        return;
    }

    let user = await User.findOne({ email });

    if(!user){
        user = await User.create({ name: email.split("@")[0], email });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await redis.set(`otp:${email}`, otp, "EX", 600);

    await publishToQueue("send-otp", {
        to: email,
        subject: "Your ChatApp Verification Code",
        body: `Your OTP is: ${otp}\n\nThis code will expire in 10 minutes.`,
    });

    res.json({ message: "OTP sent to your email" });
});

export const verifyOtp = TryCatch(async (req, res) => {
    const { email, otp } = req.body;

    if(!email || !otp){
        res.status(400).json({ message: "Email and OTP are required" });
        return;
    }

    const user = await User.findOne({ email });

    if(!user){
        res.status(404).json({ message: "User not found" });
        return;
    }

    const storedOtp = await redis.get(`otp:${email}`);

    if(!storedOtp || storedOtp !== otp){
        res.status(400).json({ message: "Invalid or expired OTP" });
        return;
    }

    await redis.del(`otp:${email}`);

    const token = jwt.sign(
        { user: { _id: user._id, name: user.name, email: user.email } },
        process.env.JWT_SECRET as string,
        { expiresIn: "15d" }
    );

    res.json({
        message: "Login successful",
        token,
        user: { _id: user._id, name: user.name, email: user.email },
    });
});

export const getMe = TryCatch(async (req: AuthenticatedRequest, res) => {
    const user = req.user;

    if(!user){
        res.status(401).json({ message: "Unauthorized" });
        return;
    }

    res.json({ user });
});

export const getAllUsers = TryCatch(async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;

    if(!userId){
        res.status(401).json({ message: "Unauthorized" });
        return;
    }

    const users = await User.find({ _id: { $ne: userId } });

    res.json({ users });
});

export const getUserById = TryCatch(async (req, res) => {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if(!user){
        res.status(404).json({ message: "User not found" });
        return;
    }

    res.json(user);
});

export const updateUser = TryCatch(async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { name } = req.body;

    if(!name){
        res.status(400).json({ message: "Name is required" });
        return;
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { name },
        { new: true }
    );

    if(!user){
        res.status(404).json({ message: "User not found" });
        return;
    }

    const token = jwt.sign(
        { user: { _id: user._id, name: user.name, email: user.email } },
        process.env.JWT_SECRET as string,
        { expiresIn: "15d" }
    );

    res.json({
        message: "Profile updated successfully",
        token,
        user: { _id: user._id, name: user.name, email: user.email },
    });
});
