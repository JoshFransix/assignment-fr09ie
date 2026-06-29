import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { linkWalletAddress } from '../api/requests/Auth';
import { updateUser } from '../store/authSlice';
import { getApiErrorMessage } from '../utils/apiError';
import {
  connectInjectedWallet,
  formatWalletAddress,
  getInjectedProvider,
  hasInjectedWallet,
} from '../utils/ethereum';

/**
 * Connect an injected wallet and optionally persist the address on the user profile.
 * Never throws — returns the address on success or null on failure (avoids CRA error overlay
 * when the user leaves the page while MetaMask is still connecting).
 */
export function useWalletConnect({ persist = true, active = true } = {}) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.value.user);
  const mountedRef = useRef(true);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [localAddress, setLocalAddress] = useState(null);

  const walletAddress = localAddress || user?.wallet_address || null;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const connect = useCallback(async () => {
    if (!active || !mountedRef.current) {
      return null;
    }

    setConnecting(true);
    setError(null);

    try {
      const address = await connectInjectedWallet();
      if (!mountedRef.current) {
        return null;
      }

      if (!address) {
        const message =
          'Could not connect to MetaMask. Unlock the extension, close other wallet plugins, then try again.';
        setError(message);
        return null;
      }

      setLocalAddress(address);

      const shouldPersist = persist && Boolean(localStorage.getItem('token'));
      if (shouldPersist) {
        const res = await linkWalletAddress(address);
        if (!mountedRef.current) {
          return null;
        }
        const updatedUser = res?.user || res?.model || { wallet_address: address };
        dispatch(
          updateUser({
            ...user,
            ...updatedUser,
            wallet_address: updatedUser.wallet_address || address,
          })
        );
      }

      return address;
    } catch (err) {
      const message = getApiErrorMessage(err, 'Could not connect wallet');
      if (mountedRef.current) {
        setError(message);
      }
      return null;
    } finally {
      if (mountedRef.current) {
        setConnecting(false);
      }
    }
  }, [active, dispatch, persist, user]);

  useEffect(() => {
    const provider = getInjectedProvider();
    if (!active || !provider?.on || !persist || !user?._id) {
      return undefined;
    }

    const onAccountsChanged = (accounts) => {
      const next = accounts?.[0];
      if (!next || next === user.wallet_address || !mountedRef.current) {
        return;
      }
      linkWalletAddress(next)
        .then((res) => {
          if (!mountedRef.current) {
            return;
          }
          const updatedUser = res?.user || res?.model || { wallet_address: next };
          dispatch(
            updateUser({
              ...user,
              ...updatedUser,
              wallet_address: next,
            })
          );
        })
        .catch(() => {
          // ignore — user may be on login or logged out
        });
    };

    provider.on('accountsChanged', onAccountsChanged);
    return () => {
      provider.removeListener?.('accountsChanged', onAccountsChanged);
    };
  }, [active, dispatch, persist, user]);

  return {
    walletAddress,
    formattedAddress: formatWalletAddress(walletAddress),
    connecting,
    error,
    isAvailable: active && hasInjectedWallet(),
    connect,
    clearError: () => setError(null),
    setLocalAddress,
  };
}
