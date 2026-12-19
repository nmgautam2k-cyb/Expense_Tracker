//works when user tries to access protected transaction APIs, first authMiddleware exectues to verfies JWT token then user can access transaction APIs
import express from "express";
import {addTransaction,getTransaction,updateTransaction,deleteTransaction} from "../controllers/transactionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router =express.Router();

router.post("/",authMiddleware,addTransaction);
router.get("/",authMiddleware,getTransaction);
router.put("/:id",authMiddleware,updateTransaction);
router.delete("/:id",authMiddleware,deleteTransaction);

export default router;