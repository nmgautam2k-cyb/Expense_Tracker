//Provides financial information for the main dashboard
import { Op } from "sequelize";
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

// Helper function to format date as YYYY-MM-DD
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// GET DASHBOARD DATA
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const today = new Date();

    //currentMonthh
    const currentMonthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1,
    );

    const currentMonthEnd = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
    );

    const startDate = formatDate(currentMonthStart);
    const endDate = formatDate(currentMonthEnd);

    //get currentMonth transac.
    const currentTransactions = await Transaction.findAll({
      where: {
        user_id: userId,
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
    });

    // Calculate total income and expenses
    let totalIncome = 0;
    let totalExpenses = 0;

    currentTransactions.forEach((transaction) => {
      if (transaction.type === "income") {
        totalIncome += Number(transaction.amount);
      } else if (transaction.type === "expense") {
        totalExpenses += Number(transaction.amount);
      }
    });

    const balance = totalIncome - totalExpenses;

    // Get recent 5 transactions
    const recentTransactions = await Transaction.findAll({
      where: {
        user_id: userId,
      },
      include: [
        {
          model: Category,
          attributes: ["name", "type"],
        },
      ],
      order: [
        ["date", "DESC"],
        ["createdAt", "DESC"],
      ],
      limit: 5,
    });

    //last 6m transac
    const sixMonthsStart = new Date(
      today.getFullYear(),
      today.getMonth() - 5,
      1,
    );

    const monthlyTransactions = await Transaction.findAll({
      where: {
        user_id: userId,
        date: {
          [Op.between]: [formatDate(sixMonthsStart), endDate],
        },
      },
    });

  
    const monthlyOverview = [];

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);

      const month = monthDate.getMonth();
      const year = monthDate.getFullYear();

      let income = 0;
      let expenses = 0;

      monthlyTransactions.forEach((transaction) => {
        const transactionDate = new Date(`${transaction.date}T00:00:00`);

        if (
          transactionDate.getMonth() === month &&
          transactionDate.getFullYear() === year
        ) {
          if (transaction.type === "income") {
            income += Number(transaction.amount);
          } else if (transaction.type === "expense") {
            expenses += Number(transaction.amount);
          }
        }
      });

      monthlyOverview.push({
        month: monthDate.toLocaleString("en-US", {
          month: "short",
        }),
        year,
        income,
        expenses,
      });
    }

    return res.status(200).json({
      summary: {
        totalIncome,
        totalExpenses,
        balance,
      },
      recentTransactions,
      monthlyOverview,
    });
  } catch (error) {
    next(error);
  }
};

export { getDashboard };
