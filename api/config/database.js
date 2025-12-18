const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  "newsdb",
  "root",
  "root",
  {
    host: process.env.DB_HOST || "localhost",
    dialect: "mysql",
    logging: false,
  }
);

module.exports = sequelize;
