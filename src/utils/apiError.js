/** Normalize API rejection payloads into a user-visible string */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (error instanceof Error) {
    const message = error.message || '';
    if (/invalid url/i.test(message)) {
      return 'Cannot reach the API. Restart with yarn start and ensure REACT_APP_API is http://localhost:7645.';
    }
    if (/network error|failed to fetch|econnrefused/i.test(message)) {
      return 'Cannot reach the API server. Run yarn start and check that port 7645 is listening.';
    }
    return message || fallback;
  }
  if (typeof error.message === 'string') {
    if (/invalid url/i.test(error.message)) {
      return 'Cannot reach the API. Restart with yarn start and ensure REACT_APP_API is http://localhost:7645.';
    }
    return error.message;
  }
  if (typeof error.error === 'string') return error.error;
  if (typeof error.msg === 'string') return error.msg;
  return fallback;
}
