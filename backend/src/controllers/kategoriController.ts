import { Request, Response, NextFunction } from 'express';
import * as kategoriService from '../services/kategoriService';

export async function listele(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await kategoriService.kategorileriListele());
  } catch (err) {
    next(err);
  }
}

export async function olustur(req: Request, res: Response, next: NextFunction) {
  try {
    const kategori = await kategoriService.kategoriOlustur(req.body);
    res.status(201).json(kategori);
  } catch (err) {
    next(err);
  }
}

export async function sil(req: Request, res: Response, next: NextFunction) {
  try {
    await kategoriService.kategoriSil(Number(req.params.id));
    res.json({ message: 'Kategori başarıyla silindi.' });
  } catch (err) {
    next(err);
  }
}
