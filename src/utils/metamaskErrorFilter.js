/** MetaMask extension errors that should not crash the CRA dev overlay */
export function isMetaMaskConnectNoise(reason) {
  const msg =
    reason?.message ||
    reason?.reason?.message ||
    (typeof reason === 'string' ? reason : '') ||
    String(reason ?? '');

  return typeof msg === 'string' && /failed to connect to metamask/i.test(msg);
}

export function installMetaMaskErrorSuppression() {
  if (typeof window === 'undefined' || window.__blaiexsMetaMaskFilterInstalled) {
    return;
  }
  window.__blaiexsMetaMaskFilterInstalled = true;

  window.addEventListener('error', (event) => {
    if (isMetaMaskConnectNoise(event.error || event.message)) {
      event.preventDefault();
      if (process.env.NODE_ENV === 'development') {
        console.warn('[wallet] Ignored MetaMask extension error:', event.error || event.message);
      }
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (isMetaMaskConnectNoise(event.reason)) {
      event.preventDefault();
      if (process.env.NODE_ENV === 'development') {
        console.warn('[wallet] Ignored MetaMask promise rejection:', event.reason);
      }
    }
  });
}
