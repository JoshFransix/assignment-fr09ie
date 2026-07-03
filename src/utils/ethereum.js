/** Browser wallet helpers (MetaMask and other injected EIP-1193 providers) */

import { NETWORKS } from "../constants";

const CONNECT_TIMEOUT_MS = 45000;

function withTimeout(promise, ms, message) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), ms);
    }),
  ]);
}

/**
 * Prefer MetaMask when multiple extensions inject providers (avoids broken aggregators).
 */
export function getInjectedProvider() {
  try {
    if (typeof window === "undefined" || !window.ethereum) {
      return null;
    }

    const { ethereum } = window;

    if (Array.isArray(ethereum.providers) && ethereum.providers.length > 0) {
      const metamask = ethereum.providers.find((p) => p.isMetaMask);
      const coinbase = ethereum.providers.find((p) => p.isCoinbaseWallet);
      return metamask || coinbase || ethereum.providers[0];
    }

    return ethereum;
  } catch {
    return null;
  }
}

export function hasInjectedWallet() {
  return Boolean(getInjectedProvider());
}

export function parseWalletError(error) {
  if (!error) {
    return "Could not connect wallet.";
  }

  const code = error.code ?? error?.data?.code;
  if (code === 4001) {
    return "Connection cancelled. Open your wallet extension and approve the request.";
  }
  if (code === -32002) {
    return "A connection is already pending. Open your wallet extension and complete or dismiss it.";
  }
  if (typeof error.message === "string" && error.message.trim()) {
    if (/failed to connect to metamask/i.test(error.message)) {
      return "MetaMask is unavailable or the connection was interrupted. Unlock MetaMask, close other wallet extensions, then try again from the wallet page.";
    }
    if (/unexpected error/i.test(error.message)) {
      return "Wallet extension failed. Try disabling other wallet extensions, use MetaMask only, then refresh the page.";
    }
    return error.message;
  }
  return "Could not connect wallet.";
}

async function requestAccounts(provider) {
  let accounts;
  try {
    accounts = await provider.request({
      method: "eth_requestAccounts",
    });
  } catch (error) {
    throw new Error(parseWalletError(error));
  }

  if (!Array.isArray(accounts) || accounts.length === 0) {
    throw new Error("No wallet account was selected.");
  }

  return accounts[0];
}

/**
 * Connect only when the user clicks a wallet button (never call on page load).
 * Returns address or null — does not throw (avoids CRA runtime overlay).
 */
export async function connectInjectedWallet() {
  const provider = getInjectedProvider();
  if (!provider) {
    return null;
  }

  try {
    return await withTimeout(
      requestAccounts(provider),
      CONNECT_TIMEOUT_MS,
      "Wallet connection timed out. Open your wallet extension (MetaMask), approve access, or disable conflicting wallet extensions and refresh.",
    );
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("[wallet] connect failed:", parseWalletError(error));
    }
    return null;
  }
}

/**
 * Reads the connected chain from the injected provider.
 * Returns null when there's no provider or the request fails.
 */
export async function getChainId() {
  const provider = getInjectedProvider();
  if (!provider) {
    return null;
  }

  try {
    const chainIdHex = await provider.request({ method: "eth_chainId" });
    return parseInt(chainIdHex, 16);
  } catch {
    return null;
  }
}

export function getNetworkLabel(chainId) {
  const network = Object.values(NETWORKS).find((n) => n.chainId === chainId);
  return network ? network.name : `Unknown network (${chainId})`;
}

export function formatWalletAddress(address, start = 6, end = 4) {
  if (!address || typeof address !== "string") {
    return "";
  }
  if (address.length <= start + end + 2) {
    return address;
  }
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}
