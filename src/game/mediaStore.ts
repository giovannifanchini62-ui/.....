/**
 * IndexedDB storage for large Admin-imported binary assets (custom level audio
 * MP3/WAV/OGG and custom background images/videos MP4/WebM) so customizations
 * persist locally across reloads without hitting localStorage's 5 MB quota.
 */

const DB_NAME = 'sonate-gd-media-v1';
const STORE_NAME = 'media';
const DB_VERSION = 1;

export interface StoredMediaEntry {
  key: string;
  blob: Blob;
  name: string;
  mime: string;
  size: number;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;
const objectUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponible sur ce navigateur.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error ?? new Error('Impossible d’ouvrir IndexedDB.'));
    };
  });
  return dbPromise;
}

export function audioMediaKey(levelId: string): string {
  return `audio:${levelId}`;
}

export function bgMediaKey(scope: string): string {
  return `bg:${scope}`;
}

export async function saveMediaBlob(
  key: string,
  file: Blob,
  name: string
): Promise<string> {
  const db = await openMediaDb();
  const entry: StoredMediaEntry = {
    key,
    blob: file,
    name,
    mime: file.type || 'application/octet-stream',
    size: file.size,
    updatedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Erreur de sauvegarde média.'));
  });
  const prevUrl = objectUrlCache.get(key);
  if (prevUrl) URL.revokeObjectURL(prevUrl);
  const nextUrl = URL.createObjectURL(file);
  objectUrlCache.set(key, nextUrl);
  return nextUrl;
}

export async function loadMediaEntry(key: string): Promise<StoredMediaEntry | null> {
  try {
    const db = await openMediaDb();
    return await new Promise<StoredMediaEntry | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as StoredMediaEntry | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function getMediaObjectUrl(key: string): Promise<{ url: string; entry: StoredMediaEntry } | null> {
  const entry = await loadMediaEntry(key);
  if (!entry) return null;
  const cached = objectUrlCache.get(key);
  if (cached) return { url: cached, entry };
  const url = URL.createObjectURL(entry.blob);
  objectUrlCache.set(key, url);
  return { url, entry };
}

export async function deleteMediaBlob(key: string): Promise<void> {
  const prevUrl = objectUrlCache.get(key);
  if (prevUrl) {
    URL.revokeObjectURL(prevUrl);
    objectUrlCache.delete(key);
  }
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function clearAllMedia(): Promise<void> {
  for (const url of objectUrlCache.values()) {
    URL.revokeObjectURL(url);
  }
  objectUrlCache.clear();
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function listAllMediaEntries(): Promise<StoredMediaEntry[]> {
  try {
    const db = await openMediaDb();
    return await new Promise<StoredMediaEntry[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(((req.result as StoredMediaEntry[] | undefined) ?? []).sort((a, b) => a.key.localeCompare(b.key)));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

