import dotenv from 'dotenv';
import app from './app';
import { initDatabase } from './config/database';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

async function startServer(): Promise<void> {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Backend server is running: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
