import SavingsGoal from "../models/SavingsGoal.js";

//CREATE
const addSavingsGoal = async (req, res, next) => {
  try {
    const { title, target_amount, deadline } = req.body;

    if (!title || !target_amount) {
      return res.status(400).json({
        message: "Title and target amount are required",
      });
    }

    if (!Number.isFinite(Number(target_amount)) || Number(target_amount) <= 0) {
      return res.status(400).json({
        message: "Target amount must be greater than zero",
      });
    }

    const savingsGoal = await SavingsGoal.create({
      user_id: req.user.id,
      title: title.trim(),
      target_amount,
      saved_amount: 0,
      deadline: deadline || null,
      status: "active",
    });

    return res.status(201).json({
      message: "Savings goal created successfully",
      savingsGoal,
    });
  } catch (error) {
    next(error);
  }
};

//GET 
const getSavingsGoals = async (req, res, next) => {
  try {
    const savingsGoals = await SavingsGoal.findAll({
      where: {
        user_id: req.user.id,
      },
      order: [["createdAt", "DESC"]],
    });

    const result = savingsGoals.map((goal) => {
      const target = Number(goal.target_amount);
      const saved = Number(goal.saved_amount);

      const remaining = Math.max(target - saved, 0);

      const progress = Math.min((saved / target) * 100, 100);

      return {
        ...goal.toJSON(),
        remaining,
        progress: Number(progress.toFixed(2)),
      };
    });

    return res.status(200).json({
      savingsGoals: result,
    });
  } catch (error) {
    next(error);
  }
};

//UPDATE
const updateSavingsGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, target_amount, deadline } = req.body;

    const savingsGoal = await SavingsGoal.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!savingsGoal) {
      return res.status(404).json({
        message: "Savings goal not found",
      });
    }

    const newTitle = title?.trim() || savingsGoal.title;

    const newTarget = target_amount ?? savingsGoal.target_amount;

    if (!Number.isFinite(Number(newTarget)) || Number(newTarget) <= 0) {
      return res.status(400).json({
        message: "Target amount must be greater than zero",
      });
    }

    const savedAmount = Number(savingsGoal.saved_amount);

    await savingsGoal.update({
      title: newTitle,
      target_amount: newTarget,
      deadline:
        deadline === undefined ? savingsGoal.deadline : deadline || null,
      status: savedAmount >= Number(newTarget) ? "completed" : "active",
    });

    return res.status(200).json({
      message: "Savings goal updated successfully",
      savingsGoal,
    });
  } catch (error) {
    next(error);
  }
};

//add contribution
const addSavingsContribution = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Contribution amount must be greater than zero",
      });
    }

    const savingsGoal = await SavingsGoal.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!savingsGoal) {
      return res.status(404).json({
        message: "Savings goal not found",
      });
    }

    if (savingsGoal.status === "completed") {
      return res.status(400).json({
        message: "This savings goal is already completed",
      });
    }

    const newSavedAmount = Number(savingsGoal.saved_amount) + Number(amount);

    const targetAmount = Number(savingsGoal.target_amount);

    const newStatus = newSavedAmount >= targetAmount ? "completed" : "active";

    await savingsGoal.update({
      saved_amount: newSavedAmount,
      status: newStatus,
    });

    const remaining = Math.max(targetAmount - newSavedAmount, 0);

    const progress = Math.min((newSavedAmount / targetAmount) * 100, 100);

    return res.status(200).json({
      message: "Savings contribution added successfully",
      savingsGoal,
      remaining,
      progress: Number(progress.toFixed(2)),
    });
  } catch (error) {
    next(error);
  }
};

//DELETE 
const deleteSavingsGoal = async (req, res, next) => {
  try {
    const { id } = req.params;

    const savingsGoal = await SavingsGoal.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!savingsGoal) {
      return res.status(404).json({
        message: "Savings goal not found",
      });
    }

    await savingsGoal.destroy();

    return res.status(200).json({
      message: "Savings goal deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {addSavingsGoal,getSavingsGoals,updateSavingsGoal,addSavingsContribution,deleteSavingsGoal};
