//Handles monthly and category-wise budgets(set a sepdning limit)

import { Op } from "sequelize";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";

//CREATE BUDGET
const addBudget = async (req, res, next) => {
  try {
    const { category_id, amount, month, year } = req.body;

    if (!category_id || !amount || !month || !year) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0 || !Number.isInteger(Number(month)) ||Number(month) < 1 || Number(month) > 12 ||!Number.isInteger(Number(year)) || Number(year) < 2000) {
      return res.status(400).json({
        message: "Invalid budget amount, month or year",
      });
    }

    const category = await Category.findOne({
      where: {
        id: category_id,
        type: "expense",
        [Op.or]:[
          { user_id: null }, { user_id: req.user.id }
        ],
      },
    });

    if (!category) {
      return res.status(400).json({
        message: "Invalid expense category",
      });
    }

    const existingBudget = await Budget.findOne({
      where: {
        user_id: req.user.id,
        category_id,
        month,
        year,
      },
    });

    if (existingBudget) {
      return res.status(409).json({
        message: "Budget already exists for this category and month",
      });
    }

    const budget = await Budget.create({
      user_id: req.user.id,
      category_id,
      amount,
      month,
      year,
    });

    return res.status(201).json({
      message: "Budget created successfully",
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL BUDGETS
const getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.findAll({
      where: {
        user_id: req.user.id,
      },
      include: [
        {
          model: Category,
          attributes: ["name", "type"],
        },
      ],
      order: [
        ["year", "DESC"],
        ["month", "DESC"],
      ],
    });

    const result = await Promise.all(
      budgets.map(async (budget) => {
        const startDate = `${budget.year}-${String(budget.month).padStart(2, "0")}-01`;

        const lastDay = new Date(budget.year, budget.month, 0).getDate();

        const endDate = `${budget.year}-${String(budget.month).padStart(2, "0")}-${lastDay}`;

        const spent =
          (await Transaction.sum("amount", {
            where: {
              user_id: req.user.id,
              category_id: budget.category_id,
              type: "expense",
              date: {
                [Op.between]: [startDate, endDate],
              },
            },
          })) || 0;

        const budgetAmount = Number(budget.amount);

        return {
          ...budget.toJSON(),
          spent: Number(spent),
          remaining: budgetAmount - Number(spent),
        };
      }),
    );

    return res.status(200).json({
      budgets: result,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE BUDGET
const updateBudget = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { category_id, amount, month, year } = req.body;

    const budget = await Budget.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    const newCategoryId = category_id ?? budget.category_id;
    const newAmount = amount ?? budget.amount;
    const newMonth = month ?? budget.month;
    const newYear = year ?? budget.year;

    if (
      !Number.isFinite(Number(newAmount)) ||
      Number(newAmount) <= 0 ||
      !Number.isInteger(Number(newMonth)) ||
      Number(newMonth) < 1 ||
      Number(newMonth) > 12 ||
      !Number.isInteger(Number(newYear)) ||
      Number(newYear) < 2000
    ) {
      return res.status(400).json({
        message: "Invalid budget amount, month or year",
      });
    }

    const category = await Category.findOne({
      where: {
        id: newCategoryId,
        type: "expense",
        [Op.or]: [{ user_id: null }, { user_id: req.user.id }],
      },
    });

    if (!category) {
      return res.status(400).json({
        message: "Invalid expense category",
      });
    }

    const duplicateBudget = await Budget.findOne({
      where: {
        user_id: req.user.id,
        category_id: newCategoryId,
        month: newMonth,
        year: newYear,
        id: {
          [Op.ne]: id,
        },
      },
    });

    if (duplicateBudget) {
      return res.status(409).json({
        message: "Budget already exists for this category and month",
      });
    }

    await budget.update({
      category_id: newCategoryId,
      amount: newAmount,
      month: newMonth,
      year: newYear,
    });

    return res.status(200).json({
      message: "Budget updated successfully",
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE BUDGET
const deleteBudget = async (req, res, next) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    await budget.destroy();

    return res.status(200).json({
      message: "Budget deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export { addBudget, getBudgets, updateBudget, deleteBudget };
