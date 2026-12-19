import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

const Category = sequelize.define(
  "Category", // Model name (missing in your code)
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true, // Corrected spelling
      autoIncrement: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    type: {
      type: DataTypes.ENUM("income", "expense"),
      allowNull: false,
    },
  },
  {
    tableName: "categories",
    timestamps: true,
  },
);

export default Category;
