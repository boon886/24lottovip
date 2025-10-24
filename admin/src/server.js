const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 4006;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Fatal start error:', err);
  process.exit(1);
});

module.exports = { start };

