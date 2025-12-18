const app = require("./app");
const sequelize = require("./config/database");
const { connectRabbitMQ } = require("./config/rabbitmq");

require("./models/News");

const PORT = 3000;

// PINDAHKAN KE ATAS - sebelum start()
const searchRoutes = require("./routes/search");
app.use("/api/search", searchRoutes);

async function start() {
  await sequelize.sync();
  console.log("Database connected & tables synced");

  await connectRabbitMQ();

  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
  });
}

start();