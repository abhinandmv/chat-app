import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import chatRoutes from './routes/chat.js'
import cors from 'cors';
import { app ,server} from './config/socket.js';

dotenv.config();

connectDB();


app.use(express.json());

app.use(cors({
  origin: "http://localhost:3000", // Your local frontend
  credentials: true,               // Allows cookies/headers
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use("/api/v1",chatRoutes);


const port = process.env.PORT;

server.listen(port,()=>{
    console.log(`Server is running on port ${port}`);
});
