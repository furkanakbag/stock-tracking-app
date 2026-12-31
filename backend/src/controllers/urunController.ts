import { Request, Response, NextFunction } from 'express';
import * as urunService from '../services/urunService';

export async function listele(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await urunService.urunleriListele());
  } catch (err) {
    next(err);
  }
}

export async function detay(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await urunService.urunDetayGetir(Number(req.params.id)));
  } catch (err) {
    next(err);
  }
}

export async function olustur(req: Request, res: Response, next: NextFunction) {
  try {
    const urun = await urunService.urunOlustur(req.body);
    res.status(201).json(urun);
  } catch (err) {
    next(err);
  }
}

export async function guncelle(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await urunService.urunGuncelle(Number(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}

export async function durumDegistir(req: Request, res: Response, next: NextFunction) {
  try {
    const { aktif } = req.body;
    res.json(await urunService.urunDurumDegistir(Number(req.params.id), aktif));
  } catch (err) {
    next(err);
  }
}

export async function sil(req: Request, res: Response, next: NextFunction) {
  try {
    await urunService.urunSil(Number(req.params.id));
    res.json({ message: 'Ürün kalıcı olarak silindi.' });
  } catch (err) {
    next(err);
  }
}
