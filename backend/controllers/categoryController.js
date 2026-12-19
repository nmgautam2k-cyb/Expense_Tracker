// Handles income and expense categories
// Saves and manages categories in the Category table
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import { Op } from "sequelize";

// CREATE
const addCategory = async (req, res, next) => {
  try {
    const { name, type } = req.body;
    const userId = req.user.id;

    if (!name || !type) {
      return res.status(400).json({
        message: "Name and type are required",
      });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({
        message: "Invalid category type",
      });
    }

    const existingCategory = await Category.findOne({
      where: {
        name: name.trim(),
        type,
        user_id: userId,
      },
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    const category = await Category.create({
      user_id: userId,
      name: name.trim(),
      type,
    });

    return res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// READ
const getCategory = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: {
        user_id: req.user.id,
      },
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type } = req.body;
    const userId = req.user.id;

    const category = await Category.findOne({
      where: {
        id,
        user_id: userId,
      },
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    const newName = name?.trim() || category.name;
    const newType = type ?? category.type;

    if (!["income", "expense"].includes(newType)) {
      return res.status(400).json({
        message: "Invalid category type",
      });
    }

    // Check duplicate category
    const existingCategory = await Category.findOne({
      where: {
        name: newName,
        type: newType,
        user_id: userId,
        id: {
          [Op.ne]: id,
        },
      },
    });

    if (existingCategory) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    // Update
    await category.update({
      name: newName,
      type: newType,
    });

    return res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const category = await Category.findOne({
      where: {
        id,
        user_id: userId,
      },
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    // Check existing transactions and budgets
    const transactionCount = await Transaction.count({
      where: {
        category_id: id,
        user_id: userId,
      },
    });

    const budgetCount = await Budget.count({
      where: {
        category_id: id,
        user_id: userId,
      },
    });

    if (transactionCount > 0 || budgetCount > 0) {
      return res.status(400).json({
        message: "Cannot delete category because it is already in use",
      });
    }

    // Delete category
    await category.destroy();

    return res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export { addCategory, getCategory, updateCategory, deleteCategory };
