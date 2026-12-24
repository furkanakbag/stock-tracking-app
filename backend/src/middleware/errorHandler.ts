import { Request, Response, NextFunction } from 'express';
import {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError,
} from 'sequelize';
import { HttpError } from '../utils/HttpError';

interface SequelizeLikeError {
  name?: string;
  parent?: { code?: string };
  original?: { code?: string };
  errors?: Array<{ path?: string; message?: string }>;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  const seqErr = (typeof err === 'object' && err !== null ? err : {}) as SequelizeLikeError;
  const pgCode = seqErr.parent?.code ?? seqErr.original?.code;

  if (
    err instanceof UniqueConstraintError ||
    seqErr.name === 'SequelizeUniqueConstraintError' ||
    pgCode === '23505'
  ) {
    const field =
      err instanceof UniqueConstraintError ? err.errors[0]?.path : seqErr.errors?.[0]?.path;
    if (field === 'sku') {
      res.status(409).json({
        message: 'Bu SKU kodu zaten başka bir üründe kayıtlı. Lütfen benzersiz bir SKU giriniz.',
      });
      return;
    }
    if (field === 'ad') {
      res.status(409).json({
        message: 'Bu kategori adı zaten mevcut. Farklı bir kategori adı giriniz.',
      });
      return;
    }
    res.status(409).json({ message: 'Benzersizlik (UNIQUE) kısıtı ihlal edildi.' });
    return;
  }

  if (
    err instanceof ForeignKeyConstraintError ||
    seqErr.name === 'SequelizeForeignKeyConstraintError' ||
    pgCode === '23503' ||
    pgCode === '23001'
  ) {
    res.status(409).json({
      message:
        'Bu kayıt ilişkili başka veriler (stok hareketleri veya ürünler) içerdiği için silinemez. İlişkisel bütünlük gereği ürünü silmek yerine pasife alabilirsiniz.',
    });
    return;
  }

  if (err instanceof ValidationError || seqErr.name === 'SequelizeValidationError') {
    const messages =
      err instanceof ValidationError
        ? err.errors.map((e) => e.message).join(' ')
        : seqErr.errors?.map((e) => e.message).filter(Boolean).join(' ');
    res.status(400).json({ message: messages || 'Doğrulama hatası.' });
    return;
  }

  console.error('Beklenmeyen hata:', err);
  res.status(500).json({ message: 'Sunucu tarafında beklenmeyen bir hata oluştu.' });
}