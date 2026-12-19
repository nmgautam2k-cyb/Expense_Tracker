
import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Budget = sequelize.define(
    "Budget",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false
        },

        month: {
            type: DataTypes.INTEGER,
            allowNull: false
        },

        year: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    },
    {
        tableName: "budgets",
        timestamps: true
    }
);

export default Budget;
