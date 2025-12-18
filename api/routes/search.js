const express = require("express");
const router = express.Router();
const { Client } = require("@elastic/elasticsearch");

const es = new Client({ 
  node: process.env.ELASTICSEARCH_URL || "http://elasticsearch:9200" 
});

// GET /api/search?q=keyword
router.get("/", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({
        status: "error",
        message: "Query parameter 'q' is required"
      });
    }

    const result = await es.search({
      index: "news",
      query: {
        multi_match: {
          query: q,
          fields: ["title^2", "content", "author", "source"]
        }
      }
    });

    const data = result.hits.hits.map(hit => ({
      id: hit._id,
      ...hit._source
    }));

    res.json(data);
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({
      status: "error",
      message: "Search failed",
      error: error.message
    });
  }
});

module.exports = router;