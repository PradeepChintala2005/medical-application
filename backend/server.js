import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dns from "node:dns";


dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

connectDB();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use("/api/auth",authRoutes)

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "MedicalAI API is running"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});