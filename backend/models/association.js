import User from "./User.js";
import Transaction from "./Transaction.js";
import Category from "./Category.js";
import Budget from "./Budget.js";
import SavingsGoal from "./SavingsGoal.js";

// User - Category
User.hasMany(Category, {
  foreignKey: "user_id",
});

Category.belongsTo(User, {
  foreignKey: "user_id",
});

// User - Transaction
User.hasMany(Transaction, {
  foreignKey: "user_id",
});

Transaction.belongsTo(User, {
  foreignKey: "user_id",
});

// Category - Transaction
Category.hasMany(Transaction, {
  foreignKey: "category_id",
});

Transaction.belongsTo(Category, {
  foreignKey: "category_id",
});

// User - Budget
User.hasMany(Budget, {
  foreignKey: "user_id",
});

Budget.belongsTo(User, {
  foreignKey: "user_id",
});

// Category - Budget
Category.hasMany(Budget, {
  foreignKey: "category_id",
});

Budget.belongsTo(Category, {
  foreignKey: "category_id",
});

// User - SavingsGoal
User.hasMany(SavingsGoal, {
  foreignKey: "user_id",
});

SavingsGoal.belongsTo(User, {
  foreignKey: "user_id",
});

export { User, Category, Budget, Transaction, SavingsGoal };
