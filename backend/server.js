import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import sequelize from "./config/database.js";
import "./models/association.js";

import authRoutes from "./routes/authRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import savingRoutes from "./routes/savingRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();

const app=express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Expense Tracker API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/savings", savingRoutes);
app.use(errorMiddleware);

const PORT=process.env.PORT || 5000;
const startServer=async()=>{
    try{
        await sequelize.authenticate();
        console.log("Database connected successfully");

        await sequelize.sync();
        console.log("database table created successfully");

        app.listen(PORT,()=>{
            console.log("Server running at: ", PORT);
        });
    }
    catch(error){
        console.error("unable to start server",error);
    }
}

startServer();