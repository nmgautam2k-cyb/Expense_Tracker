import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const SavingsGoal = sequelize.define(
  "SavingsGoal",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    target_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    saved_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0,
    },

    deadline: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("active", "completed"),
      allowNull: false,
      defaultValue: "active",
    },
  },
  {
    tableName: "savings_goals",
    timestamps: true,
  },
);

export default SavingsGoal;
