import Papa from 'papaparse';
import { parsePriceCOP } from './formatters';

function normalizeHeaderKey(header) {
  return String(header || '')
    .replace(/^\uFEFF/, '') // Quitar BOM UTF-8 si existe
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Quitar tildes (categoría -> categoria, descripción -> descripcion)
    .replace(/\s+/g, '_');
}

function slugifyId(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Normaliza valores SI/NO provenientes del Google Sheet.
 */
export function parseSiNo(value, defaultValue = false) {
  if (typeof value === 'boolean') return value;
  const clean = String(value ?? '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (!clean) return defaultValue;
  if (['SI', 'YES', 'TRUE', '1', 'ACTIVO', 'DISPONIBLE'].includes(clean)) return true;
  if (['NO', 'FALSE', '0', 'AGOTADO', 'INACTIVO'].includes(clean)) return false;
  return defaultValue;
}

/**
 * Normaliza un arreglo de objetos crudos (desde CSV o fallbackProductos)
 * al esquema interno uniforme de productos.
 */
export function normalizeProductos(rawRows, clientSlug = 'client') {
  if (!Array.isArray(rawRows)) return [];

  const normalized = [];
  const seenIds = new Map();

  rawRows.forEach((rawRow, idx) => {
    if (!rawRow || typeof rawRow !== 'object') return;

    // Soportar claves con mayúsculas o tildes si vienen directo de un objeto o CSV
    const mapped = {};
    Object.keys(rawRow).forEach((key) => {
      mapped[normalizeHeaderKey(key)] = rawRow[key];
    });

    const nombre = String(mapped.nombre ?? '').trim();
    if (!nombre) return; // Ignorar filas vacías

    const categoria = String(mapped.categoria ?? '').trim() || 'Menú General';
    const descripcion = String(mapped.descripcion ?? '').trim();
    const precio = parsePriceCOP(mapped.precio);
    const imagen_url = String(mapped.imagen_url ?? mapped.imagen ?? '').trim();
    const disponible = parseSiNo(mapped.disponible, true);
    const destacado = parseSiNo(mapped.destacado, false);

    const baseId = `${clientSlug}--${slugifyId(categoria)}--${slugifyId(nombre)}` || `${clientSlug}-item-${idx}`;
    const duplicateCount = seenIds.get(baseId) || 0;
    seenIds.set(baseId, duplicateCount + 1);
    const id = duplicateCount === 0 ? baseId : `${baseId}-${duplicateCount + 1}`;

    normalized.push({
      id,
      categoria,
      nombre,
      descripcion,
      precio,
      imagen_url,
      disponible,
      destacado,
    });
  });

  return normalized;
}

/**
 * Parsea texto CSV de Google Sheets soportando comas dentro de comillas,
 * comillas escapadas y saltos de línea dentro de celdas.
 */
export function parseGoogleSheetCsv(csvText, clientSlug = 'client') {
  if (!csvText || typeof csvText !== 'string') {
    return [];
  }

  const cleanCsv = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleanCsv) return [];

  // Detectar si Google devolvió una página HTML de login por error de permisos
  if (/^<!doctype html>|^<html/i.test(cleanCsv)) {
    throw new Error('El enlace devolvió HTML en lugar de CSV. Verifica que la hoja esté publicada en la web como CSV.');
  }

  const result = Papa.parse(cleanCsv, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: normalizeHeaderKey,
  });

  const items = normalizeProductos(result.data, clientSlug);
  return items;
}
