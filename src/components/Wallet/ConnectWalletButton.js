import React, { useEffect, useState } from 'react';
import { useWalletConnect } from '../../hooks/useWalletConnect';
import { authActionBtnFull } from '../ui';
import { cn } from '../ui/cn';
import { getChainId, getNetworkLabel } from '../../utils/ethereum';

/**
 * @param {Object} props
 * @param {boolean} [props.persist=true] - Save address via API when user is logged in
 * @param {string} [props.className]
 * @param {string} [props.label]
 * @param {(address: string) => void} [props.onConnected]
 * @param {string} [props.connectedAddress] - Controlled display when persist=false
 */
export const ConnectWalletButton = ({
  persist = true,
  className,
  label = 'Connect Wallet',
  onConnected,
  connectedAddress,
}) => {
  const { walletAddress, formattedAddress, connecting, error, isAvailable, connect, clearError } =
    useWalletConnect({ persist });

  const displayAddress = connectedAddress || walletAddress;
  const [chainId, setChainId] = useState(null);

  useEffect(() => {
    if (!displayAddress) {
      setChainId(null);
      return;
    }
    getChainId().then(setChainId);
  }, [displayAddress]);

  const handleClick = async () => {
    if (connecting) {
      return;
    }
    clearError();
    const address = await connect();
    if (address) {
      setChainId(await getChainId());
      if (onConnected) {
        onConnected(address);
      }
    }
  };

  if (displayAddress) {
    return (
      <div className={cn('w-full text-center', className)}>
        <p className="mb-2 text-sm text-slate-400">Connected wallet</p>
        <p className="font-mono text-sm text-primary" title={displayAddress}>
          {formattedAddress || displayAddress}
        </p>
        {chainId !== null && (
          <p className="mt-1 text-xs text-slate-500">Network: {getNetworkLabel(chainId)}</p>
        )}
        <button
          type="button"
          className="mt-3 text-sm text-slate-500 underline hover:text-slate-300"
          disabled={connecting}
          onClick={handleClick}
        >
          Switch wallet
        </button>
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      <button
        type="button"
        disabled={connecting || !isAvailable}
        onClick={handleClick}
        className={cn(authActionBtnFull, 'disabled:cursor-not-allowed disabled:opacity-60')}
      >
        {connecting ? 'Connecting…' : !isAvailable ? 'Install MetaMask' : label}
      </button>
      {!isAvailable && (
        <p className="mt-2 text-center text-xs text-slate-500">
          Install{' '}
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noreferrer"
            className="text-primary underline"
          >
            MetaMask
          </a>
          , or continue without linking a wallet and register first.
        </p>
      )}
      {isAvailable && !error && (
        <p className="mt-2 text-center text-xs text-slate-500">
          Approve the connection in your wallet popup (check the extension icon).
        </p>
      )}
      {error && <p className="mt-2 text-center text-sm text-[#eb0000]">{error}</p>}
    </div>
  );
};

export default ConnectWalletButton;
