import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase } from './config/database';
import './models'; // Model ilişkilerini yükler
import kategoriRoutes from './routes/kategoriRoutes';
import urunRoutes from './routes/urunRoutes';
import hareketRoutes from './routes/hareketRoutes';
import stokDurumuRoutes from './routes/stokDurumuRoutes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(
  cors({
    origin: 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/kategoriler', kategoriRoutes);
app.use('/api/urunler', urunRoutes);
app.use('/api/hareketler', hareketRoutes);
app.use('/api/stok-durumu', stokDurumuRoutes);

app.use(errorHandler);

async function startServer(): Promise<void> {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Backend sunucusu çalışıyor: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Sunucu başlatılamadı:', error);
    process.exit(1);
  }
}

startServer();