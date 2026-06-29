import React, { useContext } from 'react';
import { useCurrentEthPrice } from '../../hooks/GetEthPrice';
import { ToastContext } from '../../context/ToastContext';
import Tooltip from '../Tooltip';
import { cn } from '../ui/cn';

import { CopyIcon, ChainCryptoIcon } from '../../assets/icons';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';
import UserIcon from '../../assets/img/user.png';
import OpenSeaIcon from '../../assets/img/opensea.png';
import ArrowsIcon from '../../assets/img/arrows.png';

const SingleNFT = ({ nft }) => {
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;
  const { handleToast } = useContext(ToastContext);

  const imageSrc = buildUploadUrl(nft.image);

  const description = nft.description || '';
  const campaignLabel = nft?.campaign?.title || nft?.campaign?.name || 'N/A';
  const campaignSlug = nft?.campaign?.slug;

  return (
    <article className="mx-4 mb-4 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/90 shadow-card backdrop-blur-sm transition hover:border-indigo-500/40">
      <div className="flex flex-col md:flex-row">
        <div className="relative shrink-0 bg-slate-950 md:w-[200px]">
          {imageSrc ? (
            <img
              className="h-[200px] w-full object-cover md:h-full md:min-h-[200px] md:w-[200px]"
              src={imageSrc}
              alt={nft.name || 'NFT artwork'}
            />
          ) : (
            <div className="flex h-[200px] w-full items-center justify-center bg-slate-800 text-sm text-slate-500 md:h-full md:min-h-[200px]">
              No image
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 md:p-6">
          <div>
            <h3 className="text-lg font-semibold text-white">{nft.name}</h3>
            {nft?.address && (
              <Tooltip text={`https://testnets.opensea.io/assets/mumbai/${nft.address}`}>
                <button
                  type="button"
                  className="mt-1 flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-xs text-cyan hover:text-cyan/80"
                  onClick={() => {
                    const url = `https://testnets.opensea.io/assets/mumbai/${nft.address}`;
                    navigator.clipboard.writeText(url);
                    handleToast(
                      `${url.substring(0, 32)}… copied to clipboard`,
                      'success'
                    );
                  }}
                >
                  {nft.address.substring(0, 9)}…{nft.address.slice(-5)}
                  <CopyIcon className="h-3 w-3" />
                </button>
              </Tooltip>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {description.length > 280 ? `${description.substring(0, 280)}…` : description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 pt-4">
            <p className="text-sm text-slate-300">
              <span className="font-medium text-slate-200">Campaign: </span>
              {campaignSlug ? (
                <a
                  target="_blank"
                  href={`/auth/register/campaign/${campaignSlug}`}
                  rel="noreferrer"
                  className="text-cyan hover:underline"
                >
                  {campaignLabel}
                </a>
              ) : (
                <span>{campaignLabel}</span>
              )}
            </p>
            <div className="flex items-center gap-4 text-sm text-slate-400">
              {nft.price != null && !nft.is_free && currentETHPrice && (
                <span className="flex items-center gap-1 text-slate-200">
                  <ChainCryptoIcon className="h-4 w-4" />
                  {(nft.price / currentETHPrice).toFixed(2)} MATIC
                  <span className="text-slate-500">(${nft.price})</span>
                </span>
              )}
              {nft.is_free && <span className="text-emerald-400">Free</span>}
              <span className="flex items-center gap-1">
                <img src={UserIcon} alt="" className="h-4 w-4 opacity-70" />
                {nft?.leads?.length ?? 0}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 border-t border-slate-700/80 bg-slate-950/50 p-4 md:w-[200px] md:border-l md:border-t-0">
          <div className="flex flex-wrap gap-2">
            {['Esports', 'Gaming', 'Music'].map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400"
              >
                #{tag}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={cn(
                'flex flex-col items-center gap-2 rounded-lg border border-slate-700/80',
                'bg-slate-900/80 px-2 py-3 text-[11px] font-medium text-slate-400',
                'transition hover:border-slate-600 hover:text-slate-200'
              )}
            >
              <img className="h-6 w-6 opacity-80" src={ArrowsIcon} alt="" />
              Transfer
            </button>
            <button
              type="button"
              className={cn(
                'flex flex-col items-center gap-2 rounded-lg border border-slate-700/80',
                'bg-slate-900/80 px-2 py-3 text-[11px] font-medium text-slate-400',
                'transition hover:border-slate-600 hover:text-slate-200'
              )}
            >
              <img className="h-6 w-6 opacity-80" src={OpenSeaIcon} alt="" />
              OpenSea
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default SingleNFT;
