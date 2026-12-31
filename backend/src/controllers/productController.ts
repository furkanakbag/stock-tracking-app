import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/productService';

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await productService.listProducts());
  } catch (err) {
    next(err);
  }
}

export async function getDetail(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await productService.getProductDetail(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await productService.updateProduct(Number(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const { is_active } = req.body;
    res.json(await productService.updateProductStatus(Number(req.params.id), is_active));
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await productService.deleteProduct(Number(req.params.id));
    res.json({ message: 'Ürün kalıcı olarak silindi.' });
  } catch (err) {
    next(err);
  }
}
