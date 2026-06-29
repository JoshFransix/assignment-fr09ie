import React, { useState, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContext } from '../../context/ToastContext';

import Tooltip from '../Tooltip';
import { cn } from '../ui/cn';

import { logout } from '../../store/authSlice';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';

import { CompanyLogo } from '../micro/CompanyLogo';
import { CountBadge } from '../ui/CountBadge';
import AppsIcon from '../../assets/img/APPS.png';
import SwapIcon from '../../assets/img/SWAP.png';
import TransactionIcon from '../../assets/img/TRANSACTION.png';
import TokensIcon from '../../assets/img/TOKENS.png';
import BellIcon from '../../assets/img/bell.png';
import BurgerMenuIcon from '../../assets/img/burger-menu.png';
import NftMonkey from '../../assets/img/NFT-Monkey.png';
import { CopyIcon, XIcon } from '../../assets/icons';

const tabButtonClass =
  'border-b-2 border-transparent bg-transparent py-4 font-poppins text-xs font-bold uppercase tracking-wide text-slate-400 transition hover:text-white sm:text-sm';
const navButtonClass =
  'w-full rounded-lg border border-transparent bg-transparent px-4 py-2.5 text-left text-base font-medium text-cyan hover:bg-white/10';

const WalletSidebar = (props) => {
  const dispatch = useDispatch();
  const { handleToast } = useContext(ToastContext);
  const userData = useSelector((state) => state?.auth?.value?.user);

  const { currentTab, setCurrentTab, isNavigation, setIsNavigation } = props;

  const [openMenu, setOpenMenu] = useState(false);

  const handleTabs = (type) => {
    setCurrentTab(type);
    setIsNavigation('');
  };

  const walletLabel = userData?.first_name
    ? `${userData.first_name}'s wallet`
    : 'Your wallet';

  return (
    <aside className="flex h-full w-full flex-col border-l border-slate-800 bg-slate-950/95 lg:w-[380px] lg:max-w-[380px]">
      <div className="flex shrink-0 flex-wrap justify-between gap-1 border-b border-slate-800 bg-slate-900/80 px-3 sm:px-4">
        {[
          { id: 'nfts', label: 'NFTs' },
          { id: 'campaigns', label: 'Campaigns' },
          { id: 'friends', label: 'Friends' },
        ].map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => handleTabs(id)}
            className={cn(
              tabButtonClass,
              currentTab === id && !isNavigation && 'border-cyan text-cyan'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="shrink-0 bg-gradient-to-b from-slate-900 to-slate-950 px-5 py-6 text-center text-white">
          <div className="mb-4 flex items-center justify-between">
            <CompanyLogo variant="nav" className="shrink-0" />
            <div className="flex items-center gap-3">
              <button type="button" className="relative border-none bg-transparent p-0">
                <img src={BellIcon} alt="" className="h-5 w-5 opacity-90" />
                <CountBadge className="nav-tab-count-sm absolute -right-1.5 -top-1.5" value={2} />
              </button>
              <button
                type="button"
                className="border-none bg-transparent p-0"
                onClick={() => setOpenMenu((prev) => !prev)}
                aria-label={openMenu ? 'Close menu' : 'Open menu'}
              >
                {!openMenu ? (
                  <img src={BurgerMenuIcon} alt="" className="h-5 w-5" />
                ) : (
                  <XIcon className="h-5 w-5 fill-white" />
                )}
              </button>
            </div>
          </div>

          <div className={cn('transition-opacity', openMenu && 'pointer-events-none opacity-0')}>
            {!userData?.image && (
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600/30 text-lg font-bold text-indigo-300">
                {(userData?.first_name?.[0] || 'U').toUpperCase()}
              </div>
            )}
            {userData?.image && (
              <img
                className="mx-auto mb-3 h-14 w-14 rounded-full object-cover ring-2 ring-indigo-500/50"
                src={buildUploadUrl(userData.image) || ''}
                alt=""
              />
            )}
            <h3 className="text-lg font-semibold text-white">{walletLabel}</h3>
            <div className="mt-2 flex items-center justify-center text-sm">
              {userData?.wallet_address ? (
                <Tooltip text={userData.wallet_address}>
                  <button
                    type="button"
                    className="flex items-center gap-2 border-none bg-transparent text-slate-300 hover:text-cyan"
                    onClick={() => {
                      navigator.clipboard.writeText(userData.wallet_address);
                      handleToast('Address copied', 'success');
                    }}
                  >
                    {userData.wallet_address.substring(0, 8)}…{userData.wallet_address.slice(-4)}
                    <CopyIcon className="h-3.5 w-3.5" />
                  </button>
                </Tooltip>
              ) : (
                <button
                  type="button"
                  className="border-none bg-transparent text-sm text-cyan underline"
                  onClick={() => setCurrentTab('create')}
                >
                  Connect wallet
                </button>
              )}
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {[
                { icon: TokensIcon, label: 'Tokens' },
                { icon: TransactionIcon, label: 'Txns' },
                { icon: SwapIcon, label: 'Swap' },
                { icon: AppsIcon, label: 'Apps' },
              ].map(({ icon, label }) => (
                <button
                  key={label}
                  type="button"
                  className="flex flex-col items-center gap-1 rounded-lg border border-slate-700/60 bg-slate-800/50 py-2 text-[10px] text-slate-400 transition hover:border-slate-600 hover:text-white"
                >
                  <img src={icon} alt="" className="h-5 w-5 opacity-80" />
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-slate-700/60 bg-slate-800/40 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                Total balance
              </p>
              <p className="mt-1 text-2xl font-semibold text-white">
                — <span className="text-sm font-medium text-slate-400">MATIC</span>
              </p>
              <p className="text-xs text-slate-500">Demo UI — on-chain balance not loaded in this build</p>
              <button
                type="button"
                className="mt-3 w-full rounded-full bg-indigo-600 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
              >
                Add funds
              </button>
            </div>
          </div>

          <div
            className={cn(
              'mt-4 flex flex-col gap-1 transition-all',
              !openMenu && 'pointer-events-none h-0 overflow-hidden opacity-0'
            )}
          >
            {[
              ['notifications', 'Notifications'],
              ['account', 'User account'],
              ['password', 'Security'],
              ['export-wallet', 'Export wallet'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setIsNavigation(key)}
                className={cn(navButtonClass, isNavigation === key && 'bg-white/10 text-white')}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                localStorage.removeItem('keywords');
                localStorage.removeItem('singleUser');
                dispatch(logout());
              }}
              className={navButtonClass}
            >
              Log out
            </button>
          </div>
        </div>

        <div className="relative hidden flex-1 overflow-hidden bg-gradient-to-br from-indigo-950/80 via-slate-900 to-violet-950/60 p-6 md:block">
          <img
            src={NftMonkey}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-28 opacity-40"
          />
          <div className="relative z-[1] max-w-[280px]">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan/80">Coming soon</p>
            <h3 className="mt-2 text-xl font-semibold text-white">NFT drops & rewards</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Follow brand channels for campaign alerts, airdrops, and exclusive collectible drops.
            </p>
            <button type="button" className="btn-action mt-6 rounded-full px-6 py-2 text-sm">
              Get notified
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default WalletSidebar;
