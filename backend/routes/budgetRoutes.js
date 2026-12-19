import express from "express";
import{addBudget, getBudgets, updateBudget, deleteBudget} from "../controllers/budgetController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router=express.Router();
router.post("/",authMiddleware,addBudget);
router.get("/",authMiddleware,getBudgets);
router.put("/",authMiddleware,updateBudget);
router.delete("/",authMiddleware,deleteBudget);

export default router;
