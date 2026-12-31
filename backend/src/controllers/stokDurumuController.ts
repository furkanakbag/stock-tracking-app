import { Request, Response, NextFunction } from 'express';
import * as stokDurumuService from '../services/stokDurumuService';

export async function listele(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await stokDurumuService.stokDurumuListele(req.query));
  } catch (err) {
    next(err);
  }
}
