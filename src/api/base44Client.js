import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { saveLocalMediaFile } from '@/utils/mediaStore';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const resolvedAppId = appId || '6997acf9fc8089b4ff4454e4';
const apiBaseUrl = import.meta.env.DEV ? '/api' : 'https://base44.app/api';

function isValidJwtNotExpired(tok) {
  if (!tok || typeof tok !== 'string') return false;
  const parts = tok.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      return 'expired';
    }
    return true;
  } catch {
    return false;
  }
}

function clearStoredTokens() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('base44_access_token');
    window.localStorage.removeItem('token');
  } catch {
    // ignore storage errors
  }
}

const rawToken = import.meta.env.VITE_BASE44_ACCESS_TOKEN || token || '';
const sanitizedRaw =
  rawToken && rawToken !== 'YOUR_PERSONAL_ACCESS_TOKEN' && rawToken !== 'null' && rawToken !== 'undefined'
    ? rawToken.trim()
    : '';

const jwtStatus = isValidJwtNotExpired(sanitizedRaw);
if (jwtStatus === 'expired') {
  clearStoredTokens();
}

const accessToken = jwtStatus === 'expired' ? '' : sanitizedRaw;

export const isBase44Configured = Boolean(accessToken);
export const isUserSessionToken = jwtStatus === true;

const DEFAULT_USER = {
  id: 'local-user-1',
  email: 'user@cybernetic-mind.local',
  full_name: 'Johan F.',
  role: 'admin',
  avatar_url: '',
  owm_api_key: '',
  xweather_id: '',
  xweather_secret: '',
};

const SEED_DATA = {
  Anomaly: [
    {
      id: 'anom-1',
      title: 'Tlaková anomália Tatry',
      description: 'Výrazný pokles atmosférického tlaku v horskom pásme.',
      latitude: 49.164,
      longitude: 20.131,
      intensity: 72,
      type: 'meteo',
      created_date: '2026-11-29T08:00:00.000Z',
    },
    {
      id: 'anom-2',
      title: 'Signálová odchýlka Bratislava',
      description: 'Zvýšená elektromagnetická aktivita v mestskej zóne.',
      latitude: 48.1486,
      longitude: 17.1077,
      intensity: 45,
      type: 'network',
      created_date: '2026-11-29T08:30:00.000Z',
    },
    {
      id: 'anom-3',
      title: 'Búrkový systém Košice',
      description: 'Konvektívna bunka s rýchlym presunom na východ.',
      latitude: 48.7164,
      longitude: 21.2611,
      intensity: 84,
      type: 'meteo',
      created_date: '2026-11-29T09:00:00.000Z',
    },
  ],
  Post: [
    {
      id: 'post-1',
      content: 'Vitajte v Cybernetic Mind / UP Roma Connect! Systém je pripravený v lokálnom režime.',
      author_name: 'Johan F.',
      author_avatar: '',
      likes_count: 3,
      liked_by: [],
      reactions: {},
      mood: 'excited',
      media_type: 'text',
      created_date: '2026-11-29T09:00:00.000Z',
      created_by_id: 'local-user-1',
    },
  ],
  MarketplaceItem: [
    {
      id: 'mkt-1',
      title: 'Studio kondenzátorový mikrofón',
      description: 'Vhodný na nahrávanie podcastov a vokálov.',
      price: 85,
      currency: '€',
      location: 'Košice',
      status: 'AVAILABLE',
      created_date: '2026-11-29T08:00:00.000Z',
    },
  ],
  SocialEvent: [
    {
      id: 'evt-1',
      title: 'Komunitné stretnutie & Workshop AI',
      description: 'Ukážka digitálnych nástrojov a hudobného štúdia.',
      date: '2026-12-15T17:00:00.000Z',
      location: 'Košice — Kultúrne centrum',
      created_date: '2026-11-29T08:00:00.000Z',
    },
  ],
  Memory: [
    {
      id: 'mem-1',
      key: 'system_status',
      value: 'AGI.HORIZON V3 beží v lokálnom režime AI Studio.',
      category: 'context',
      tags: ['system', 'v3'],
      created_date: '2026-11-29T08:00:00.000Z',
    },
  ],
  Group: [
    {
      id: 'grp-1',
      name: 'IT Komunita Košice',
      description: 'Programovanie, AI a digitálne technológie v regióne.',
      image_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=100&h=100&fit=crop',
      members_count: 14,
      created_by_id: 'local-user-1',
      created_date: '2026-11-29T08:00:00.000Z',
    },
    {
      id: 'grp-2',
      name: 'Hudba & Podcast Studio',
      description: 'Zdieľanie nahrávok, beatov a podcastových epizód.',
      image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop',
      members_count: 9,
      created_by_id: 'other-user-1',
      created_date: '2026-11-29T08:30:00.000Z',
    },
  ],
  SocialMembership: [
    {
      id: 'memship-1',
      target_id: 'grp-1',
      target_type: 'group',
      created_by_id: 'local-user-1',
      created_date: '2026-11-29T08:05:00.000Z',
    },
  ],
  FriendRequest: [
    {
      id: 'fr-1',
      from_user_id: 'user-mario',
      from_name: 'Mário Farkaš',
      from_email: 'mario@up-roma.sk',
      to_email: 'user@cybernetic-mind.local',
      status: 'pending',
      created_date: '2026-11-29T08:15:00.000Z',
    },
    {
      id: 'fr-2',
      from_user_id: 'user-jana',
      from_name: 'Jana Rácová',
      from_email: 'jana@up-roma.sk',
      to_email: 'user@cybernetic-mind.local',
      status: 'accepted',
      created_date: '2026-11-28T14:00:00.000Z',
    },
  ],
  SavedItem: [],
  VideoPost: [
    {
      id: 'vid-1',
      title: 'Ukážka AGI.HORIZON V3 & Štúdio',
      video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      category: 'music',
      author_name: 'Tech Kanál',
      views_count: 124,
      created_date: '2026-11-29T07:00:00.000Z',
    },
  ],
  SocialPage: [
    {
      id: 'page-1',
      name: 'UP Roma Connect Oficiálne',
      category: 'Komunita',
      description: 'Oficiálne novinky, udalosti a projekty komunity.',
      followers_count: 42,
      created_by_id: 'local-user-1',
      created_date: '2026-11-29T07:30:00.000Z',
    },
  ],
};

async function fileToPersistentUrl(file) {
  if (!file) return '';
  const isVideoOrAudio =
    file.type?.startsWith('video/') ||
    file.type?.startsWith('audio/') ||
    /\.(mp4|webm|mov|m4v|mkv|avi|ogv|mp3|wav|ogg|m4a)$/i.test(file.name || '');

  // Never base64-encode videos/audio or large files; stream-store natively in IndexedDB.
  if (isVideoOrAudio || file.size > 1.5 * 1024 * 1024) {
    const { mediaRef } = await saveLocalMediaFile(file);
    return mediaRef || URL.createObjectURL(file);
  }

  if (file.type?.startsWith('image/') && file.size > 400 * 1024 && typeof document !== 'undefined') {
    try {
      const objectUrl = URL.createObjectURL(file);
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = objectUrl;
      });
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || 1) * scale));
      canvas.height = Math.max(1, Math.round((img.height || 1) * scale));
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      return canvas.toDataURL('image/jpeg', 0.82);
    } catch {
      // fall through to IndexedDB
    }
  }

  if (file.size <= 400 * 1024 && typeof FileReader !== 'undefined') {
    try {
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    } catch {
      // fall through to IndexedDB
    }
  }

  const { mediaRef } = await saveLocalMediaFile(file);
  return mediaRef || URL.createObjectURL(file);
}

function createLocalBase44Client() {
  const memoryFallback = new Map();
  const subscribers = new Map();

  const readStore = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch {
      // ignore storage errors
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  };

  const writeStore = (key, value) => {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  };

  const getUser = () => readStore('cm_local_user', { ...DEFAULT_USER });
  const setUser = (user) => writeStore('cm_local_user', user);

  const getEntityItems = (entityName) => {
    const key = `cm_entity_${entityName}`;
    if (!memoryFallback.has(key)) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          memoryFallback.set(key, parsed);
          return parsed;
        }
      } catch {
        // ignore
      }
      const seeded = SEED_DATA[entityName] ? [...SEED_DATA[entityName]] : [];
      writeStore(key, seeded);
      return seeded;
    }
    return memoryFallback.get(key);
  };

  const saveEntityItems = (entityName, items) => {
    writeStore(`cm_entity_${entityName}`, items);
  };

  const sortItems = (items, sortField) => {
    if (!sortField) return [...items];
    const desc = sortField.startsWith('-');
    const field = desc ? sortField.slice(1) : sortField;
    return [...items].sort((a, b) => {
      const av = a?.[field] ?? '';
      const bv = b?.[field] ?? '';
      if (av < bv) return desc ? 1 : -1;
      if (av > bv) return desc ? -1 : 1;
      return 0;
    });
  };

  const notifySubscribers = (entityName, event) => {
    const listeners = subscribers.get(entityName);
    if (!listeners) return;
    for (const cb of listeners) {
      try {
        cb(event);
      } catch {
        // ignore listener errors
      }
    }
  };

  const createEntityHandler = (entityName) => ({
    async list(sort, limit = 100, offset = 0) {
      const sorted = sortItems(getEntityItems(entityName), sort);
      return sorted.slice(offset, offset + limit);
    },
    async filter(query = {}, sort, limit = 100, offset = 0) {
      const items = getEntityItems(entityName).filter((item) =>
        Object.entries(query || {}).every(([k, v]) => item?.[k] === v)
      );
      return sortItems(items, sort).slice(offset, offset + limit);
    },
    async create(data) {
      const user = getUser();
      const now = new Date().toISOString();
      const record = {
        id: `${entityName.toLowerCase()}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        created_date: now,
        updated_date: now,
        created_by: user.email,
        created_by_id: user.id,
        ...data,
      };
      const items = getEntityItems(entityName);
      items.unshift(record);
      saveEntityItems(entityName, items);
      notifySubscribers(entityName, { type: 'create', id: record.id, data: record });
      return record;
    },
    async update(id, data) {
      const items = getEntityItems(entityName);
      const idx = items.findIndex((item) => item.id === id);
      if (idx === -1) return null;
      const updated = { ...items[idx], ...data, updated_date: new Date().toISOString() };
      items[idx] = updated;
      saveEntityItems(entityName, items);
      notifySubscribers(entityName, { type: 'update', id, data: updated });
      return updated;
    },
    async delete(id) {
      const items = getEntityItems(entityName);
      const existing = items.find((item) => item.id === id);
      const next = items.filter((item) => item.id !== id);
      saveEntityItems(entityName, next);
      notifySubscribers(entityName, { type: 'delete', id, data: existing });
      return { success: true };
    },
    subscribe(callback) {
      if (!subscribers.has(entityName)) subscribers.set(entityName, new Set());
      const listeners = subscribers.get(entityName);
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
  });

  const entities = new Proxy(
    {},
    {
      get(_target, prop) {
        return createEntityHandler(String(prop));
      },
    }
  );

  const auth = {
    async me() {
      return getUser();
    },
    async updateMe(data) {
      const updated = { ...getUser(), ...data };
      setUser(updated);
      return updated;
    },
    async isAuthenticated() {
      return Boolean(readStore('cm_local_authed', true));
    },
    setToken(nextToken) {
      writeStore('cm_local_token', nextToken);
      writeStore('cm_local_authed', true);
    },
    async loginViaEmailPassword(email) {
      const next = { ...getUser(), email: email || DEFAULT_USER.email };
      setUser(next);
      writeStore('cm_local_authed', true);
      return { access_token: 'local-session-token', user: next };
    },
    async register({ email }) {
      const next = { ...getUser(), email: email || DEFAULT_USER.email };
      setUser(next);
      return { status: 'ok' };
    },
    async verifyOtp() {
      writeStore('cm_local_authed', true);
      return { access_token: 'local-session-token' };
    },
    async resendOtp() {
      return { status: 'sent' };
    },
    async resetPassword() {
      return { status: 'ok' };
    },
    async resetPasswordRequest() {
      return { status: 'ok' };
    },
    loginWithProvider(_provider, returnTo = '/') {
      writeStore('cm_local_authed', true);
      window.location.href = returnTo || '/';
    },
    logout(redirectUrl) {
      writeStore('cm_local_authed', false);
      if (redirectUrl) window.location.href = redirectUrl;
    },
    redirectToLogin() {
      window.location.href = '/login';
    },
  };

  const makePlaceholderSvg = (label) => {
    const safe = String(label || 'Cybernetic Mind').slice(0, 48).replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#04151f"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><rect x="16" y="16" width="608" height="328" rx="12" fill="none" stroke="#06b6d4" stroke-opacity="0.4"/><text x="320" y="172" fill="#22d3ee" font-family="monospace" font-size="18" text-anchor="middle">CYBERNETIC MIND V3</text><text x="320" y="204" fill="#94a3b8" font-family="monospace" font-size="13" text-anchor="middle">${safe}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const integrations = {
    Core: {
      async InvokeLLM({ prompt, response_json_schema, file_urls, add_context_from_internet, model }) {
        try {
          const res = await fetch(`${apiBaseUrl}/apps/${resolvedAppId}/integration-endpoints/Core/InvokeLLM`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-App-Id': resolvedAppId,
              ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
            },
            body: JSON.stringify({
              prompt,
              ...(response_json_schema ? { response_json_schema } : {}),
              ...(file_urls ? { file_urls } : {}),
              ...(add_context_from_internet ? { add_context_from_internet } : {}),
              ...(model ? { model } : {}),
            }),
          });
          if (res.ok) {
            return await res.json();
          }
        } catch {
          // fall back to local simulation when offline/unreachable
        }
        if (response_json_schema?.properties?.lines) {
          const inputMatch = String(prompt || '').split('Vstup:\n')[1] || '';
          const lines = inputMatch
            .split('\n')
            .map((line) => line.replace(/^\d+\)\s*/, '').trim())
            .filter(Boolean);
          return { lines: lines.length ? lines : ['Preložený titulok (lokálny náhľad)'] };
        }
        if (response_json_schema?.properties?.collision_risk_score) {
          return {
            collision_risk_score: 42,
            risk_label: 'STREDNÉ',
            trajectory_prediction: 'Stabilná trajektória bez náhlej zmeny azimutu v najbližších 15 minútach.',
            threat_assessment: 'Lokálna simulácia vyhodnotila nízke až stredné prevádzkové riziko.',
            recommended_actions: [
              'Pokračovať v pasívnom monitorovaní sektoru.',
              'Overiť telemetriu susedných senzorov.',
              'Uložiť záznam do denníka anomálií.',
            ],
            estimated_time_to_impact: 'Nie je relevantné',
          };
        }
        if (response_json_schema?.properties?.palette) {
          return {
            palette: ['#06b6d4', '#0f172a', '#6366f1', '#e2e8f0'],
            typography: 'Geist / Inter pre nadpisy, JetBrains Mono pre technické štítky.',
            layout: 'Minimalistický tmavý rám s výrazným akcentom na prehrávač.',
            effects: 'Jemné neonové orámovanie a priehľadné karty (backdrop-blur).',
          };
        }
        if (response_json_schema) {
          return {};
        }
        return `[Lokálny režim AGI.HORIZON V3]\n\nPrijatý dopyt: "${String(prompt || '').slice(0, 140)}..."\n\nAplikácia beží v samostatnom režime AI Studio bez pripojenia na vzdialený Base44 backend. Lokálne úložisko pamäte, konverzácií, mapy a príspevkov je plne aktívne.`;
      },
      async GenerateImage({ prompt }) {
        return { url: makePlaceholderSvg(prompt) };
      },
      async GenerateSpeech() {
        // Minimal valid silent WAV data URI
        return {
          url: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=',
        };
      },
      async UploadFile({ file, onProgress }) {
        if (typeof onProgress === 'function') onProgress(25);
        const file_url = await fileToPersistentUrl(file);
        if (typeof onProgress === 'function') onProgress(100);
        return { file_url };
      },
      async UploadPublicFile({ file, onProgress }) {
        if (typeof onProgress === 'function') onProgress(25);
        const file_url = await fileToPersistentUrl(file);
        if (typeof onProgress === 'function') onProgress(100);
        return { file_url };
      },
      async TranscribeAudio() {
        return 'Ukážkový prepis audio stopy v lokálnom režime.';
      },
      async ExtractDataFromUploadedFile() {
        return {
          status: 'success',
          output: {
            extracted_data: [],
            summary: 'Dáta spracované v lokálnom režime.',
          },
        };
      },
      async SendEmail() {
        return { success: true };
      },
    },
  };

  return {
    auth,
    entities,
    integrations,
    analytics: {
      track: async () => {},
    },
    appLogs: {
      logUserInApp: async () => {},
    },
  };
}

const localBase44Client = createLocalBase44Client();

function wrapRemoteClient(remoteClient) {
  const getActiveToken = () => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('base44_access_token');
      if (stored && stored !== 'YOUR_PERSONAL_ACCESS_TOKEN' && stored !== 'null' && stored !== 'undefined') {
        return stored.trim();
      }
    }
    return accessToken;
  };

  const buildHeaders = (extra = {}) => {
    const activeToken = getActiveToken();
    return {
      Accept: 'application/json',
      'X-App-Id': resolvedAppId,
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      ...extra,
    };
  };

  const remoteFetchJson = async (path, options = {}) => {
    const url = path.startsWith('http') ? path : `${apiBaseUrl}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: buildHeaders(options.headers || {}),
    });
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await res.json().catch(() => null) : await res.text().catch(() => '');
    if (!res.ok) {
      const err = new Error((data && (data.message || data.detail || data.error?.message)) || `HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  };

  const safeAuthMe = async () => {
    const activeToken = getActiveToken();
    if (!activeToken || isValidJwtNotExpired(activeToken) !== true) {
      return localBase44Client.auth.me();
    }
    try {
      return await remoteFetchJson(`/apps/${resolvedAppId}/entities/User/me`);
    } catch (err) {
      if (err?.status === 401) {
        clearStoredTokens();
      }
      return localBase44Client.auth.me();
    }
  };

  const safeUpdateMe = async (data) => {
    const activeToken = getActiveToken();
    if (!activeToken || isValidJwtNotExpired(activeToken) !== true) {
      return localBase44Client.auth.updateMe(data);
    }
    try {
      return await remoteFetchJson(`/apps/${resolvedAppId}/entities/User/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (err) {
      if (!err?.status || err.status === 401 || err.status === 403) {
        return localBase44Client.auth.updateMe(data);
      }
      throw err;
    }
  };

  const shouldFallback = (err) =>
    !err?.status || err.status === 401 || err.status === 403 || err.status >= 500;

  const buildEntityParams = (query, sort, limit, skip, fields) => {
    const params = new URLSearchParams();
    if (query && Object.keys(query).length > 0) params.set('q', JSON.stringify(query));
    if (sort) params.set('sort', sort);
    if (limit) params.set('limit', String(limit));
    if (skip) params.set('skip', String(skip));
    if (fields) params.set('fields', Array.isArray(fields) ? fields.join(',') : fields);
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  };

  const readOverlay = (entityName) => {
    const fallback = { created: [], updates: {}, deletedIds: [] };
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(`cm_overlay_${entityName}`);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        created: Array.isArray(parsed.created) ? parsed.created : [],
        updates: parsed.updates && typeof parsed.updates === 'object' ? parsed.updates : {},
        deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
      };
    } catch {
      return fallback;
    }
  };

  const writeOverlay = (entityName, overlay) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(`cm_overlay_${entityName}`, JSON.stringify(overlay));
    } catch {
      // ignore storage quota errors
    }
  };

  const sortOverlayItems = (items, sortField) => {
    if (!sortField) return items;
    const desc = sortField.startsWith('-');
    const field = desc ? sortField.slice(1) : sortField;
    return [...items].sort((a, b) => {
      const av = a?.[field] ?? '';
      const bv = b?.[field] ?? '';
      if (av < bv) return desc ? 1 : -1;
      if (av > bv) return desc ? -1 : 1;
      return 0;
    });
  };

  const applyOverlayToList = (entityName, remoteItems, { query, sort, limit, skip } = {}) => {
    const overlay = readOverlay(entityName);
    const deletedSet = new Set(overlay.deletedIds);
    const filteredRemote = (Array.isArray(remoteItems) ? remoteItems : [])
      .filter((item) => !deletedSet.has(item?.id))
      .map((item) => (overlay.updates[item?.id] ? { ...item, ...overlay.updates[item.id] } : item));

    if (skip && skip > 0) {
      return filteredRemote;
    }

    const remoteIds = new Set(filteredRemote.map((i) => i?.id));
    const localCreated = overlay.created
      .filter((item) => !remoteIds.has(item?.id) && !deletedSet.has(item?.id))
      .filter((item) =>
        !query || Object.entries(query).every(([k, v]) => item?.[k] === v)
      );

    if (localCreated.length === 0) {
      return filteredRemote;
    }

    const merged = sortOverlayItems([...localCreated, ...filteredRemote], sort || '-created_date');
    return limit ? merged.slice(0, limit) : merged;
  };

  const entities = new Proxy(
    {},
    {
      get(_target, entityName) {
        if (typeof entityName !== 'string' || entityName === 'then' || entityName.startsWith('_')) {
          return undefined;
        }
        const localHandler = localBase44Client.entities[entityName];
        const entityPath = `/apps/${resolvedAppId}/entities/${entityName}`;

        const withFallback = (remoteFn, localFn) => async (...args) => {
          try {
            return await remoteFn(...args);
          } catch (err) {
            if (shouldFallback(err)) {
              return localFn(...args);
            }
            throw err;
          }
        };

        return {
          list: withFallback(
            async (sort, limit, skip, fields) => {
              const items = await remoteFetchJson(
                `${entityPath}${buildEntityParams(null, sort, limit, skip, fields)}`
              );
              return applyOverlayToList(entityName, items, { sort, limit, skip });
            },
            localHandler.list
          ),
          filter: withFallback(
            async (query, sort, limit, skip, fields) => {
              const items = await remoteFetchJson(
                `${entityPath}${buildEntityParams(query, sort, limit, skip, fields)}`
              );
              return applyOverlayToList(entityName, items, { query, sort, limit, skip });
            },
            localHandler.filter
          ),
          get: withFallback(
            async (id) => {
              const overlay = readOverlay(entityName);
              const localMatch = overlay.created.find((i) => i.id === id);
              if (localMatch) return localMatch;
              const item = await remoteFetchJson(`${entityPath}/${id}`);
              return overlay.updates[id] ? { ...item, ...overlay.updates[id] } : item;
            },
            (id) => localHandler.list().then((items) => items.find((i) => i.id === id) || null)
          ),
          create: withFallback(
            (data) =>
              remoteFetchJson(entityPath, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
              }),
            async (data) => {
              const created = await localHandler.create({ ...data, _localOnly: true });
              const overlay = readOverlay(entityName);
              overlay.created = [created, ...overlay.created];
              writeOverlay(entityName, overlay);
              return created;
            }
          ),
          update: withFallback(
            async (id, data) => {
              const overlay = readOverlay(entityName);
              if (overlay.created.some((i) => i.id === id)) {
                overlay.created = overlay.created.map((i) => (i.id === id ? { ...i, ...data } : i));
                writeOverlay(entityName, overlay);
                return overlay.created.find((i) => i.id === id);
              }
              return remoteFetchJson(`${entityPath}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
              });
            },
            async (id, data) => {
              const updated = await localHandler.update(id, data);
              const overlay = readOverlay(entityName);
              if (overlay.created.some((i) => i.id === id)) {
                overlay.created = overlay.created.map((i) => (i.id === id ? { ...i, ...data } : i));
              } else {
                overlay.updates[id] = { ...(overlay.updates[id] || {}), ...data };
              }
              writeOverlay(entityName, overlay);
              return updated || { id, ...data };
            }
          ),
          delete: withFallback(
            async (id) => {
              const overlay = readOverlay(entityName);
              if (overlay.created.some((i) => i.id === id)) {
                overlay.created = overlay.created.filter((i) => i.id !== id);
                writeOverlay(entityName, overlay);
                return { success: true };
              }
              return remoteFetchJson(`${entityPath}/${id}`, { method: 'DELETE' });
            },
            async (id) => {
              const res = await localHandler.delete(id);
              const overlay = readOverlay(entityName);
              overlay.created = overlay.created.filter((i) => i.id !== id);
              if (!overlay.deletedIds.includes(id)) overlay.deletedIds.push(id);
              writeOverlay(entityName, overlay);
              return res;
            }
          ),
          count: withFallback(
            async (query) => {
              const qs = query ? `?q=${encodeURIComponent(JSON.stringify(query))}` : '';
              const res = await remoteFetchJson(`${entityPath}/count${qs}`);
              return res?.count ?? 0;
            },
            async (query) => (await localHandler.filter(query)).length
          ),
          subscribe(callback) {
            try {
              const remoteHandler = remoteClient.entities[entityName];
              if (typeof remoteHandler?.subscribe === 'function') {
                return remoteHandler.subscribe(callback);
              }
            } catch {
              // fall back to local subscription
            }
            return localHandler.subscribe(callback);
          },
        };
      },
    }
  );

  const uploadFormWithProgress = (path, formData, onProgress) =>
    new Promise((resolve, reject) => {
      const url = path.startsWith('http') ? path : `${apiBaseUrl}${path}`;
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);
      xhr.timeout = 25000;
      const headers = buildHeaders({});
      Object.entries(headers).forEach(([k, v]) => {
        if (k.toLowerCase() !== 'content-type' && v !== undefined) {
          xhr.setRequestHeader(k, v);
        }
      });
      if (xhr.upload && typeof onProgress === 'function') {
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && ev.total > 0) {
            onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
          }
        };
      }
      xhr.onload = () => {
        let parsed = null;
        try {
          parsed = JSON.parse(xhr.responseText || '{}');
        } catch {
          parsed = xhr.responseText;
        }
        if (xhr.status >= 200 && xhr.status < 300) {
          if (typeof onProgress === 'function') onProgress(100);
          resolve(parsed);
        } else {
          const err = new Error((parsed && (parsed.message || parsed.detail)) || `HTTP ${xhr.status}`);
          err.status = xhr.status;
          err.data = parsed;
          reject(err);
        }
      };
      xhr.onerror = () => reject(new Error('Network error during upload'));
      xhr.ontimeout = () => {
        const err = new Error('Upload timeout');
        err.status = 408;
        reject(err);
      };
      xhr.send(formData);
    });

  const coreIntegrations = new Proxy(
    {},
    {
      get(_target, endpointName) {
        if (typeof endpointName !== 'string' || endpointName === 'then' || endpointName.startsWith('_')) {
          return undefined;
        }
        const localFn = localBase44Client.integrations.Core[endpointName];
        return async (data) => {
          const onProgress = typeof data?.onProgress === 'function' ? data.onProgress : null;
          const uploadFileObj = data?.file instanceof File ? data.file : null;
          const isLargeMediaUpload =
            (endpointName === 'UploadFile' || endpointName === 'UploadPublicFile') &&
            uploadFileObj &&
            (uploadFileObj.size > 15 * 1024 * 1024 ||
              (uploadFileObj.type?.startsWith('video/') && uploadFileObj.size > 10 * 1024 * 1024));

          if (isLargeMediaUpload && typeof localFn === 'function') {
            if (onProgress) onProgress(35);
            const result = await localFn({ file: uploadFileObj });
            if (onProgress) onProgress(100);
            return result;
          }

          try {
            const hasFile =
              data instanceof FormData ||
              (data && typeof data === 'object' && Object.values(data).some((v) => v instanceof File));
            if (hasFile) {
              const formData = data instanceof FormData ? data : new FormData();
              if (!(data instanceof FormData)) {
                Object.keys(data).forEach((key) => {
                  if (key === 'onProgress') return;
                  const val = data[key];
                  if (val instanceof File) {
                    formData.append(key, val, val.name);
                  } else if (typeof val === 'object' && val !== null) {
                    formData.append(key, JSON.stringify(val));
                  } else if (val !== undefined && typeof val !== 'function') {
                    formData.append(key, val);
                  }
                });
              }
              return await uploadFormWithProgress(
                `/apps/${resolvedAppId}/integration-endpoints/Core/${endpointName}`,
                formData,
                onProgress
              );
            }
            return await remoteFetchJson(`/apps/${resolvedAppId}/integration-endpoints/Core/${endpointName}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(data ?? {}),
            });
          } catch (err) {
            const fallbackStatuses = [400, 401, 403, 404, 408, 413, 415];
            if (
              typeof localFn === 'function' &&
              (shouldFallback(err) || fallbackStatuses.includes(err?.status))
            ) {
              if (onProgress) onProgress(80);
              const res = await localFn(data);
              if (onProgress) onProgress(100);
              return res;
            }
            throw err;
          }
        };
      },
    }
  );

  const wrappedIntegrations = new Proxy(remoteClient.integrations, {
    get(target, prop) {
      if (prop === 'Core') return coreIntegrations;
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    },
  });

  const wrappedAuth = {
    ...remoteClient.auth,
    me: safeAuthMe,
    updateMe: safeUpdateMe,
    async isAuthenticated() {
      const activeToken = getActiveToken();
      if (!activeToken || isValidJwtNotExpired(activeToken) !== true) {
        return localBase44Client.auth.isAuthenticated();
      }
      try {
        const me = await safeAuthMe();
        return Boolean(me);
      } catch {
        return false;
      }
    },
  };

  const wrappedAppLogs = {
    async logUserInApp(pageName) {
      try {
        await remoteFetchJson(`/app-logs/${resolvedAppId}/log-user-in-app/${encodeURIComponent(pageName)}`, {
          method: 'POST',
        });
      } catch {
        // Silently ignore telemetry/logging failures
      }
    },
  };

  const wrappedAnalytics = {
    async track() {},
    cleanup() {},
  };

  return new Proxy(remoteClient, {
    get(target, prop) {
      if (prop === 'entities') return entities;
      if (prop === 'integrations') return wrappedIntegrations;
      if (prop === 'auth') return wrappedAuth;
      if (prop === 'appLogs') return wrappedAppLogs;
      if (prop === 'analytics') return wrappedAnalytics;
      const val = target[prop];
      return typeof val === 'function' ? val.bind(target) : val;
    },
  });
}

export const base44 = isBase44Configured
  ? wrapRemoteClient(
      createClient({
        appId: resolvedAppId,
        serverUrl: import.meta.env.DEV ? '' : 'https://base44.app',
        analytics: { enabled: false },
        ...(functionsVersion ? { functionsVersion } : {}),
        ...(appBaseUrl ? { appBaseUrl } : {}),
        ...(accessToken
          ? {
              token: accessToken,
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          : {}),
      })
    )
  : localBase44Client;
