/**
 * Persistent IndexedDB store for user-imported local font files (.ttf/.otf/.woff/.woff2).
 * Binary ArrayBuffers survive app closes, browser reloads, and Android device restarts.
 */

export interface StoredCustomFont {
  id: string;
  name: string;
  familyName: string;
  fileName: string;
  format: string;
  isNastaliq: boolean;
  data: ArrayBuffer;
  addedAt: string;
}

const DB_NAME = 'islamic_world_ai_fonts_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_fonts';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable on this device.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open font database.'));
  });
}

export async function getAllCustomFonts(): Promise<StoredCustomFont[]> {
  try {
    const db = await openDb();
    return await new Promise<StoredCustomFont[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredCustomFont[]) || []);
      req.onerror = () => reject(req.error || new Error('Failed to read custom fonts.'));
    });
  } catch {
    return [];
  }
}

export async function saveCustomFont(font: StoredCustomFont): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(font);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to save font to device storage.'));
  });
}

export async function deleteCustomFont(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error || new Error('Failed to delete custom font.'));
  });
}

export async function registerFontFaceFromBuffer(
  familyName: string,
  buffer: ArrayBuffer,
): Promise<FontFace> {
  if (typeof FontFace === 'undefined' || !document.fonts) {
    throw new Error('Dynamic font loading is not supported in this browser.');
  }
  const face = new FontFace(familyName, buffer.slice(0));
  const loaded = await face.load();
  document.fonts.add(loaded);
  return loaded;
}

export function detectFontFormat(fileName: string): string | null {
  const ext = fileName.toLowerCase().split('.').pop() || '';
  if (ext === 'ttf' || ext === 'otf' || ext === 'woff' || ext === 'woff2') {
    return ext.toUpperCase();
  }
  return null;
}

export function cleanFontDisplayName(fileName: string): string {
  return fileName
    .replace(/\.(ttf|otf|woff2?)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
