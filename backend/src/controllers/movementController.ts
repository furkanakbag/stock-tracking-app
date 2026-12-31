import { Request, Response, NextFunction } from 'express';
import * as movementService from '../services/movementService';

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await movementService.listMovements(req.query));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const movement = await movementService.createMovement(req.body);
    res.status(201).json(movement);
  } catch (err) {
    next(err);
  }
}
