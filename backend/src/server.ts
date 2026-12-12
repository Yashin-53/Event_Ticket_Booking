import dotenv from 'dotenv';
import app = require('./app');
import connectDB = require('./config/db');

dotenv.config();

const port = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
  .catch((err: Error) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
