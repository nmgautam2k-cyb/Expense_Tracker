import {DataTypes} from "sequelize";
import sequelize from "../config/database.js";

const Transaction = sequelize.define("Transaction", {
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

        type: {
            type: DataTypes.ENUM("income", "expense"),
            allowNull: false
        },

        description: {
            type: DataTypes.STRING,
            allowNull: true
        },

        date: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        payment_method: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        tableName: "transactions",
        timestamps: true
    }
);

export default Transaction;