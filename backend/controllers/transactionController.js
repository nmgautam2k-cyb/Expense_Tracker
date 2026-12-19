// Handles income and expense transactions (CRUD operations)
import { Op } from "sequelize";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

//CREATE
const addTransaction = async (req, res, next) => {
  try {
    const { category_id, amount, type, description, date, payment_method } =req.body;

    if (!category_id || !amount || !type || !date) {
      return res.status(400).json({
        message: "Required fields are missing",
      });
    }

    if (
      !["income", "expense"].includes(type) ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid transaction type or amount",
      });
    }

    const category = await Category.findOne({
      where: {
        id: category_id,
        type,
        [Op.or]: [{ user_id: null }, { user_id: req.user.id }],
      },
    });

    if (!category) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    const transaction = await Transaction.create({
      user_id: req.user.id,
      category_id,
      amount,
      type,
      description,
      date,
      payment_method,
    });

    return res.status(201).json({
      message: "Transaction added successfully",
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

//READ
const getTransaction = async (req, res, next) => {
  try {
    const transactions = await Transaction.findAll({
      where: {
        user_id: req.user.id,
      },

      include: [
        {
          model: Category,
          attributes: ["name", "type"],
        },
      ],

      order: [["date", "DESC"]],
    });

    return res.status(200).json({
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

//UPDATE
const updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    const { category_id, amount, type, description, date, payment_method } =
      req.body;

    const newCategoryId = category_id ?? transaction.category_id;
    const newType = type ?? transaction.type;
    const newAmount = amount ?? transaction.amount;

    if (
      !["income", "expense"].includes(newType) ||
      !Number.isFinite(Number(newAmount)) ||
      Number(newAmount) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid transaction type or amount",
      });
    }

    const category = await Category.findOne({
      where: {
        id: newCategoryId,
        type: newType,
        [Op.or]: [{ user_id: null }, { user_id: req.user.id }],
      },
    });

    if (!category) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    await transaction.update({
      category_id: newCategoryId,
      amount: newAmount,
      type: newType,
      description: description ?? transaction.description,
      date: date ?? transaction.date,
      payment_method: payment_method ?? transaction.payment_method,
    });

    return res.status(200).json({
      message: "Transaction updated successfully",
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

//DELETE
const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    await transaction.destroy();

    return res.status(200).json({
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export {addTransaction, getTransaction,updateTransaction, deleteTransaction };
