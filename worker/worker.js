const amqp = require("amqplib");
const { Client } = require("@elastic/elasticsearch");

// Gunakan environment variable atau default
const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://rabbitmq:5672";
const ELASTICSEARCH_URL = process.env.ELASTICSEARCH_URL || "http://elasticsearch:9200";

const es = new Client({ node: ELASTICSEARCH_URL });

async function connectRabbitMQ(retries = 10) {
  try {
    console.log(`🔌 Connecting to RabbitMQ: ${RABBITMQ_URL}`);
    return await amqp.connect(RABBITMQ_URL);
  } catch (err) {
    console.log(`⏳ RabbitMQ not ready, retrying... (${retries})`);
    if (retries === 0) {
      console.error("❌ Failed to connect to RabbitMQ after all retries");
      throw err;
    }
    await new Promise(res => setTimeout(res, 5000));
    return connectRabbitMQ(retries - 1);
  }
}

async function startWorker() {
  try {
    const connection = await connectRabbitMQ();
    const channel = await connection.createChannel();

    await channel.assertQueue("news_queue", { durable: true });

    console.log("🟢 Worker connected & waiting for messages...");

    // Prefetch untuk memastikan worker tidak overload
    channel.prefetch(1);

    channel.consume("news_queue", async (msg) => {
      if (!msg) return;

      try {
        const data = JSON.parse(msg.content.toString());
        console.log("📩 Received:", data);

        // Index ke Elasticsearch
        await es.index({
          index: "news",
          document: data
        });

        channel.ack(msg);
        console.log("✅ Saved to Elasticsearch:", data.id || data.title);
      } catch (error) {
        console.error("❌ Error processing message:", error);
        // Reject dan requeue jika ada error
        channel.nack(msg, false, true);
      }
    });

    // Handle connection errors
    connection.on("error", (err) => {
      console.error("❌ RabbitMQ connection error:", err);
    });

    connection.on("close", () => {
      console.log("⚠️  RabbitMQ connection closed, attempting to reconnect...");
      setTimeout(startWorker, 5000);
    });

  } catch (error) {
    console.error("❌ Worker startup error:", error);
    process.exit(1);
  }
}

startWorker().catch(console.error);