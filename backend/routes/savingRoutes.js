
import express from "express";
import{addSavingsGoal,getSavingsGoals,updateSavingsGoal,addSavingsContribution,deleteSavingsGoal}  from "../controllers/savingController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, addSavingsGoal);
router.get("/", authMiddleware, getSavingsGoals);
router.put("/:id", authMiddleware, updateSavingsGoal);
router.post("/:id/contribute", authMiddleware, addSavingsContribution);
router.delete("/:id", authMiddleware, deleteSavingsGoal);

export default  router;
