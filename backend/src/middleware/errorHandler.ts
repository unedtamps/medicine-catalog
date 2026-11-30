import type { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors: Record<string, string> | null;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    statusCode = 500,
    errors: Record<string, string> | null = null
  ) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    status: 'error',
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

interface SequelizeErrorLike extends Error {
  errors?: Array<{ path?: string; message: string }>;
  type?: string;
}

export function errorHandler(
  err: Error | AppError | SequelizeErrorLike,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  const seqErr = err as SequelizeErrorLike;
  if (
    seqErr.name === 'SequelizeValidationError' ||
    seqErr.name === 'SequelizeUniqueConstraintError'
  ) {
    const errors: Record<string, string> = {};
    for (const item of seqErr.errors || []) {
      errors[item.path || '_general'] = item.message;
    }
    res.status(400).json({
      status: 'error',
      message: 'Data yang dikirim tidak valid.',
      errors,
    });
    return;
  }

  if (seqErr.type === 'entity.parse.failed') {
    res.status(400).json({
      status: 'error',
      message: 'Format JSON pada request body tidak valid.',
    });
    return;
  }

  console.error('[ERROR]', err);
  res.status(500).json({
    status: 'error',
    message: 'Terjadi kesalahan internal pada server.',
  });
}
