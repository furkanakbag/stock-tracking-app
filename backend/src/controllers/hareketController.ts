import { Request, Response, NextFunction } from 'express';
import * as hareketService from '../services/hareketService';

export async function listele(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await hareketService.hareketleriListele(req.query));
  } catch (err) {
    next(err);
  }
}

export async function olustur(req: Request, res: Response, next: NextFunction) {
  try {
    const hareket = await hareketService.hareketOlustur(req.body);
    res.status(201).json(hareket);
  } catch (err) {
    next(err);
  }
}
