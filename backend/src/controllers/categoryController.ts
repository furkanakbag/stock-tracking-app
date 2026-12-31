import { Request, Response, NextFunction } from 'express';
import * as categoryService from '../services/categoryService';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await categoryService.listCategories());
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await categoryService.deleteCategory(Number(req.params.id));
    res.json({ message: 'Kategori başarıyla silindi.' });
  } catch (err) {
    next(err);
  }
}
