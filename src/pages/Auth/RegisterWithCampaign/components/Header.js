import React from 'react';
import moment from 'moment';

import { useCurrentEthPrice } from '../../../../hooks/GetEthPrice';
import { buildApiUrl } from '../../../../api/resolveApiBaseUrl';
import { ChainCryptoIcon } from '../../../../assets/icons';

function getImageSrc(image) {
  if (!image) return null;
  if (image instanceof File) {
    return URL.createObjectURL(image);
  }
  if (typeof image === 'string' && image.startsWith('data:')) {
    return image;
  }
  return buildApiUrl(`/uploads/${image}`);
}

export const Header = ({ campaign }) => {
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;
  const campaignEndsAt = moment(campaign?.ends_at);
  const title = campaign?.title || campaign?.name || 'Campaign';
  const coverSrc = getImageSrc(campaign?.cover);
  const logoSrc = getImageSrc(campaign?.logo);
  const nft = campaign?.nft;
  const website = campaign?.website
    ? campaign.website.replace(/^https?:\/\//i, '')
    : null;

  return (
    <header className="mb-8 overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/80 shadow-card">
      <div className="relative h-40 sm:h-52">
        {coverSrc ? (
          <img src={coverSrc} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-indigo-900/80 via-slate-800 to-violet-900/60" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
        {logoSrc && (
          <img
            src={logoSrc}
            alt=""
            className="absolute bottom-4 left-4 h-16 w-16 rounded-xl border-2 border-slate-600 object-cover shadow-lg sm:h-20 sm:w-20"
          />
        )}
        <div className="absolute bottom-4 left-4 sm:left-28">
          {!logoSrc && (
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {logoSrc && (
          <h1 className="mb-4 truncate text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        )}

        <div className="grid min-w-0 grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="min-w-0 rounded-xl border border-slate-700/60 bg-slate-800/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Campaign end</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {campaignEndsAt.isValid() ? campaignEndsAt.format('MMM D, YYYY') : '—'}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-slate-700/60 bg-slate-800/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total supply</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {nft?.copies ?? '—'}
              <span className="ml-1 text-sm font-normal text-slate-400">NFTs</span>
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-slate-700/60 bg-slate-800/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cost</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {!nft?.price || nft.price <= 0 || nft.is_free ? (
                'FREE'
              ) : (
                <>
                  €{nft.price}
                  {currentETHPrice && (
                    <span className="mt-1 flex items-center gap-1 text-xs font-normal text-slate-400">
                      {(nft.price / currentETHPrice).toFixed(2)} MATIC
                      <ChainCryptoIcon className="h-3 w-3" />
                    </span>
                  )}
                </>
              )}
            </p>
          </div>
          <div className="min-w-0 rounded-xl border border-slate-700/60 bg-slate-800/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Website</p>
            {website ? (
              <a
                href={`https://${website}`}
                target="_blank"
                rel="noreferrer"
                title={website}
                className="mt-2 block min-w-0 truncate text-sm font-medium text-cyan hover:underline"
              >
                {website}
              </a>
            ) : (
              <p className="mt-2 text-sm text-slate-500">—</p>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
