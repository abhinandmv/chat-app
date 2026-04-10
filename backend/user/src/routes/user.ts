import express from 'express';
import { loginUser, verifyOtp, getMe, getAllUsers, getUserById, updateUser } from '../controllers/user.js';
import isAuth from '../middlewares/isAuth.js';

const router = express.Router();

router.post("/login", loginUser);
router.post("/verify", verifyOtp);
router.get("/me", isAuth, getMe);
router.get("/users/all", isAuth, getAllUsers);
router.get("/user/:userId", getUserById);
router.post("/update/user", isAuth, updateUser);

export default router;
