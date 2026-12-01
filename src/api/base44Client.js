import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const resolvedAppId = appId || '6997acf9fc8089b4ff4454e4';
const rawToken = import.meta.env.VITE_BASE44_ACCESS_TOKEN || token || '';
const accessToken = rawToken && rawToken !== 'YOUR_PERSONAL_ACCESS_TOKEN' ? rawToken : '';

export const isBase44Configured = Boolean(accessToken);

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
      group_id: 'grp-1',
      user_id: 'local-user-1',
      type: 'group',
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
      async InvokeLLM({ prompt, response_json_schema }) {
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
      async UploadFile({ file }) {
        const file_url = file ? URL.createObjectURL(file) : '';
        return { file_url };
      },
      async UploadPublicFile({ file }) {
        const file_url = file ? URL.createObjectURL(file) : '';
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

export const base44 = isBase44Configured
  ? createClient({
      appId: resolvedAppId,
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
  : createLocalBase44Client();
