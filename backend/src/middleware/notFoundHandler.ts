import { Request, Response } from 'express';

// Hiçbir route ile eşleşmeyen istekler için 404 yanıtı
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ message: `İstenen kaynak bulunamadı: ${req.method} ${req.originalUrl}` });
}
