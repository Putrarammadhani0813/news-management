const express = require("express");
const app = express();

app.use(express.json());

const newsRoutes = require("./routes/newsRoutes");
app.use("/api/news", newsRoutes);

module.exports = app;
