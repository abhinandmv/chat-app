import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { connectRabbitMQ } from './config/rabbitmq.js';
import userRoutes from './routes/user.js';
import cors from 'cors';

dotenv.config();

connectDB();
connectRabbitMQ();

const app = express();

app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/api/v1", userRoutes);

const port = process.env.PORT;

app.listen(port, () => {
    console.log(`User Service is running on port ${port}`);
});
