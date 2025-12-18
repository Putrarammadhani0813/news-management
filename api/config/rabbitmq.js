const amqp = require("amqplib");

let channel;

async function connectRabbitMQ() {
  const host = process.env.RABBITMQ_HOST || "rabbitmq";
  const connection = await amqp.connect(`amqp://${host}`);
  channel = await connection.createChannel();
  await channel.assertQueue("news_queue");
  console.log("RabbitMQ connected");
}

function publishToQueue(data) {
  channel.sendToQueue(
    "news_queue",
    Buffer.from(JSON.stringify(data))
  );
}

module.exports = { connectRabbitMQ, publishToQueue };
