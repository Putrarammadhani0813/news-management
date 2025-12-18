const express = require("express");
const router = express.Router();
const News = require("../models/News");
const { publishToQueue } = require("../config/rabbitmq");

// GET
router.get("/", async (req, res) => {
  const news = await News.findAll();
  res.json(news);
});

// POST
router.post("/", async (req, res) => {
  const data = await News.create(req.body);

  publishToQueue({
    id: data.id,
    title: data.title,
    author: data.author
  });

  res.status(201).json(data);
});

module.exports = router;
