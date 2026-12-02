import { useState, useEffect } from 'react';

const DB_NAME = 'cm_media_store_v1';
const STORE_NAME = 'files';
const PREFIX = 'cm-media://';

const objectUrlCache = new Map();
const metadataCache = new Map();
let dbPromise = null;

function openMediaDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

export function isLocalMediaRef(value) {
  return typeof value === 'string' && value.startsWith(PREFIX);
}

export function inferMediaKindFromRef(ref) {
  if (!isLocalMediaRef(ref)) return null;
  const rest = ref.slice(PREFIX.length);
  const slashIdx = rest.indexOf('/');
  if (slashIdx === -1) return null;
  return rest.slice(0, slashIdx);
}

function getKindFromFile(file) {
  const type = String(file?.type || '').toLowerCase();
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('audio/')) return 'audio';
  const name = String(file?.name || '').toLowerCase();
  if (/\.(mp4|webm|mov|m4v|mkv|avi|ogv)$/.test(name)) return 'video';
  if (/\.(jpg|jpeg|png|gif|webp|avif|svg|bmp)$/.test(name)) return 'image';
  if (/\.(mp3|wav|ogg|m4a|flac|aac)$/.test(name)) return 'audio';
  return 'file';
}

export async function saveLocalMediaFile(file) {
  if (!file) return { mediaRef: '', objectUrl: '' };

  const kind = getKindFromFile(file);
  const id = `${kind}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const mediaRef = `${PREFIX}${id}`;
  const objectUrl = URL.createObjectURL(file);

  objectUrlCache.set(mediaRef, objectUrl);
  metadataCache.set(mediaRef, {
    blob: file,
    name: file.name || `media-${Date.now()}`,
    type: file.type || (kind === 'video' ? 'video/mp4' : 'application/octet-stream'),
    size: file.size || 0,
  });

  const db = await openMediaDb();
  if (db) {
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put({
          id: mediaRef,
          blob: file,
          name: file.name || `media-${Date.now()}`,
          type: file.type || '',
          size: file.size || 0,
          createdAt: Date.now(),
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  return { mediaRef, objectUrl };
}

export async function getLocalMediaFile(mediaRef) {
  if (!isLocalMediaRef(mediaRef)) return null;
  if (metadataCache.has(mediaRef)) {
    return metadataCache.get(mediaRef);
  }
  const db = await openMediaDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(mediaRef);
      req.onsuccess = () => {
        const record = req.result;
        if (!record || !record.blob) {
          resolve(null);
          return;
        }
        const meta = {
          blob: record.blob,
          name: record.name || 'media',
          type: record.type || record.blob.type || '',
          size: record.size || record.blob.size || 0,
        };
        metadataCache.set(mediaRef, meta);
        if (!objectUrlCache.has(mediaRef)) {
          objectUrlCache.set(mediaRef, URL.createObjectURL(record.blob));
        }
        resolve(meta);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function getCachedMediaUrl(mediaRef) {
  if (!mediaRef) return '';
  if (!isLocalMediaRef(mediaRef)) return mediaRef;
  return objectUrlCache.get(mediaRef) || '';
}

export async function resolveMediaUrl(mediaRef) {
  if (!mediaRef) return '';
  if (!isLocalMediaRef(mediaRef)) return mediaRef;
  if (objectUrlCache.has(mediaRef)) {
    return objectUrlCache.get(mediaRef);
  }
  const record = await getLocalMediaFile(mediaRef);
  if (!record?.blob) return '';
  if (!objectUrlCache.has(mediaRef)) {
    objectUrlCache.set(mediaRef, URL.createObjectURL(record.blob));
  }
  return objectUrlCache.get(mediaRef) || '';
}

export function useResolvedMediaUrl(mediaRef) {
  const [resolved, setResolved] = useState(() => getCachedMediaUrl(mediaRef));

  useEffect(() => {
    if (!mediaRef) {
      setResolved('');
      return;
    }
    if (!isLocalMediaRef(mediaRef)) {
      setResolved(mediaRef);
      return;
    }
    const cached = getCachedMediaUrl(mediaRef);
    if (cached) {
      setResolved(cached);
      return;
    }
    let active = true;
    resolveMediaUrl(mediaRef).then((url) => {
      if (active) setResolved(url || '');
    });
    return () => {
      active = false;
    };
  }, [mediaRef]);

  return resolved;
}

export async function deleteLocalMedia(mediaRef) {
  if (!isLocalMediaRef(mediaRef)) return;
  const cached = objectUrlCache.get(mediaRef);
  if (cached) {
    URL.revokeObjectURL(cached);
    objectUrlCache.delete(mediaRef);
  }
  metadataCache.delete(mediaRef);
  const db = await openMediaDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(mediaRef);
  } catch {
    // ignore cleanup failures
  }
}
