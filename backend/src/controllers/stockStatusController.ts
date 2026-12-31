import { Request, Response, NextFunction } from 'express';
import * as stockStatusService from '../services/stockStatusService';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await stockStatusService.listStockStatus(req.query));
  } catch (err) {
    next(err);
  }
}
