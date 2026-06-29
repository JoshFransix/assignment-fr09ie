const DEFAULT_API_BASE = 'http://localhost:7645';

/**
 * CRA inlines REACT_APP_* at build time. Normalize so axios always gets a valid origin.
 */
export function resolveApiBaseUrl() {
  let raw = process.env.REACT_APP_API;

  if (raw == null || raw === '' || raw === 'undefined' || raw === 'null') {
    return DEFAULT_API_BASE;
  }

  raw = String(raw).trim();
  if (!raw) {
    return DEFAULT_API_BASE;
  }

  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`;
    const parsed = new URL(withProtocol);
    if (!parsed.hostname) {
      return DEFAULT_API_BASE;
    }
    return parsed.origin;
  } catch {
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.warn(
        `[api] Invalid REACT_APP_API "${raw}", using ${DEFAULT_API_BASE}. ` +
          'Run yarn start (sets REACT_APP_API=http://localhost:7645) or set REACT_APP_API yourself.'
      );
    }
    return DEFAULT_API_BASE;
  }
}

export function buildApiUrl(path) {
  const base = resolveApiBaseUrl();
  if (!path) {
    return base;
  }
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

/** Uploaded file name or data URL → full URL for <img src> */
export function buildUploadUrl(filename) {
  if (filename == null || filename === '') return null;
  const value = String(filename);
  if (value.startsWith('data:')) return value;
  if (/^https?:\/\//i.test(value)) return value;
  const normalized = value.replace(/^\/+/, '').replace(/^uploads\//, '');
  return buildApiUrl(`/uploads/${normalized}`);
}
