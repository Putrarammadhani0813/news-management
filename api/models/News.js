const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const News = sequelize.define("news", {
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  author: DataTypes.STRING,
  source: DataTypes.STRING,
});

module.exports = News;
