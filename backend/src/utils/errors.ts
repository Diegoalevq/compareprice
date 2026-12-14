import type { Context } from "hono";

const errors = {
  INVALID_INPUT: [400, "Entrada inválida"],
  INVALID_CSV: [400, "Archivo CSV inválido"],
  INVALID_RANGE: [400, "Intervalo de fechas invertido"],
  AMBIGUOUS_NAME: [400, "Nombre incompleto o incompatible con la marca o presentación"],
  INVALID_CREDENTIALS: [401, "Credenciales incorrectas"],
  UNAUTHORIZED: [401, "Sesión ausente, inválida o expirada"],
  FORBIDDEN: [403, "Acceso denegado"],
  ORIGIN_DENIED: [403, "Origen no permitido"],
  NOT_FOUND: [404, "Recurso no encontrado"],
  METHOD_NOT_ALLOWED: [405, "Método no permitido"],
  DUPLICATE_EMAIL: [409, "El correo ya está registrado"],
  DUPLICATE_NAME: [409, "El nombre ya está registrado"],
  CATEGORY_IN_USE: [409, "La categoría tiene productos asociados"],
  PRODUCT_IN_LIST: [409, "No se puede eliminar el producto"],
  CONFIRM_REQUIRED: [409, "Se requiere confirmar la eliminación"],
  WRITE_CONFLICT: [409, "Conflicto de escritura"],
  TOO_LARGE: [413, "Solicitud demasiado grande"],
  RATE_LIMITED: [429, "Límite de solicitudes superado"],
  INTERNAL_ERROR: [500, "Error interno"],
  NOT_READY: [503, "Infraestructura no disponible"],
} as const;

export class AppError extends Error {
  constructor(readonly code: keyof typeof errors) {
    super(errors[code][1]);
  }

  get status() {
    return errors[this.code][0];
  }
}

export class ConfirmationRequired extends AppError {
  readonly details;

  constructor(
    id: string,
    revision: string,
    prices: { id: string; productId: string; storeId: string; priceCents: number; date: string }[] = [],
    branches: { id: string; name: string; address: string }[] = [],
  ) {
    super("CONFIRM_REQUIRED");
    this.details = { id, revision, prices, branches };
  }
}

export function errorResponse(error: unknown, c: Context) {
  const { code, message, status } = error instanceof AppError ? error : new AppError("INTERNAL_ERROR");
  // Tras interrumpir un cuerpo excesivo pueden quedar bytes pendientes en el socket.
  if (status === 413) c.header("Connection", "close");
  const details = error instanceof ConfirmationRequired ? error.details : undefined;
  return c.json({ error: { code, message, details } }, status);
}
