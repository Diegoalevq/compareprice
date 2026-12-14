import { AppError } from "../utils/errors";

const maxBody = 1100 * 1024;
const maxFile = 1024 * 1024;

async function readBounded(request: Request) {
  if (Number(request.headers.get("Content-Length")) > maxBody) throw new AppError("TOO_LARGE");
  if (!request.body) throw new AppError("INVALID_CSV");

  const reader = request.body.getReader();
  const buffer = Buffer.alloc(maxBody);
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return buffer.subarray(0, size);
      if (size + value.byteLength > maxBody) throw new AppError("TOO_LARGE");
      buffer.set(value, size);
      size += value.byteLength;
    }
  } catch (error) {
    await reader.cancel().catch(() => undefined);
    if (error instanceof AppError) throw error;
    throw new AppError("INVALID_CSV");
  } finally {
    reader.releaseLock();
  }
}

// Un único archivo. La API nativa tolera cabeceras de parte mal formadas o repetidas.
function validateHeaders(text: string) {
  const headers = new Map<string, string>();
  for (const line of text.split("\r\n")) {
    const header = /^([!#$%&'*+.^_|~0-9a-z-]+):([^\x00-\x08\x0a-\x1f\x7f]*)$/i.exec(line);
    const key = header?.[1]?.toLowerCase();
    if (!key || headers.has(key)) throw new AppError("INVALID_CSV");
    headers.set(key, header?.[2]?.trim() ?? "");
  }
  const disposition = headers.get("content-disposition");
  if (!disposition || !/^form-data\s*;/i.test(disposition)) throw new AppError("INVALID_CSV");

  const params = new Map<string, string>();
  const param = /\s*;\s*([!#$%&'*+.^_|~0-9a-z-]+)\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([!#$%&'*+.^_|~0-9a-z-]+))/iy;
  param.lastIndex = "form-data".length;
  while (param.lastIndex < disposition.length) {
    const match = param.exec(disposition);
    const key = match?.[1]?.toLowerCase();
    if (!match || !key || params.has(key)) throw new AppError("INVALID_CSV");
    params.set(key, match[2]?.replace(/\\(.)/g, "$1") ?? match[3] ?? "");
  }
  if (params.get("name") !== "file" || !params.get("filename")) throw new AppError("INVALID_CSV");
}

function skipPadding(body: Buffer, offset: number) {
  while (body[offset] === 32 || body[offset] === 9) offset++;
  return offset;
}

export async function readCsvFile(request: Request) {
  const body = await readBounded(request);
  const type = request.headers.get("Content-Type") ?? "";
  const match = /^multipart\/form-data[ \t]*;[ \t]*boundary=(?:"((?:[^"\\]|\\.)+)"|([a-z0-9'+_.-]+))$/i.exec(type);
  const boundary = match?.[1]?.replace(/\\(.)/g, "$1") ?? match?.[2];
  if (!boundary || !/^[a-z0-9'()+_,./:=? -]{1,70}$/i.test(boundary) || boundary.endsWith(" ")) {
    throw new AppError("INVALID_CSV");
  }

  const marker = "--" + boundary;
  const opening = skipPadding(body, marker.length);
  const headersEnd = body.indexOf("\r\n\r\n");
  if (body.indexOf(marker) !== 0 || body.indexOf("\r\n") !== opening || headersEnd <= opening + 2) {
    throw new AppError("INVALID_CSV");
  }
  validateHeaders(body.toString("latin1", opening + 2, headersEnd));

  // RFC 2046 §5.1.1: ninguna línea de la parte puede comenzar por el delimitador.
  // La primera coincidencia debe cerrar el archivo único, sin partes ni datos posteriores.
  const stop = body.indexOf("\r\n" + marker, headersEnd + 2);
  const close = stop + 2 + marker.length;
  if (stop < headersEnd + 4 || body.toString("latin1", close, close + 2) !== "--") {
    throw new AppError("INVALID_CSV");
  }
  const tail = body.subarray(skipPadding(body, close + 2));
  if (tail.length && !tail.equals(Buffer.from("\r\n"))) throw new AppError("INVALID_CSV");
  const file = body.subarray(headersEnd + 4, stop);
  if (file.length > maxFile) throw new AppError("TOO_LARGE");
  return file;
}
