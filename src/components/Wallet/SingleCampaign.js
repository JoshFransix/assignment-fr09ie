
import React from 'react';

import CalendarIcon from '../../assets/img/calendar.png';
import { EthIcon } from '../../assets/icons';
import Tooltip from '../Tooltip';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const nth = (d) => {
  if (d > 3 && d < 21) return 'th';
  switch (d % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
};

const SingleCampaign = ({ campaign, currentETHPrice, nfts = [] }) => {
  const endsAt = campaign?.ends_at ? new Date(campaign.ends_at) : null;
  const hasValidEndDate = endsAt && !Number.isNaN(endsAt.getTime());

  const campaignData =
    campaign?.nft ||
    nfts.find((item) => item._id === campaign?.nft_id) ||
    {};

  const keywords = Array.isArray(campaign?.keywords)
    ? campaign.keywords
    : Array.isArray(campaign?.keyword_ids)
      ? campaign.keyword_ids
      : [];

  const content = campaign?.content || '';

  return (
    <article className="mx-4 mb-4 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/90 shadow-card">
      <div className="flex flex-col md:flex-row">
        <div className="shrink-0 md:w-[200px]">
          {campaign?.cover && (
            <img
              className="h-[200px] w-full object-cover md:h-full md:min-h-[200px]"
              src={buildUploadUrl(campaign.cover) || ''}
              alt={campaign.name || 'Campaign'}
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 md:p-6">
          <h3 className="text-lg font-semibold text-white">{campaign?.name}</h3>
          {content && (
            <div
              className="text-sm leading-relaxed text-slate-400 [&_p]:mb-2"
              dangerouslySetInnerHTML={{
                __html: content.length > 541 ? `${content.substring(0, 541)}...` : content,
              }}
            />
          )}
          <div className="flex flex-row justify-between">
            <div className="flex flex-wrap items-end gap-2.5">
              {keywords.map((keyword, index) => {
                const label =
                  typeof keyword === 'string' ? keyword : keyword?.word || keyword?.keyword?.word || '';
                if (!label) return null;
                return (
                  <span
                    key={`${label}-${index}`}
                    className="rounded-xl bg-[#5c7f91] px-[5px] py-0.5 text-center text-xs lowercase text-white"
                  >
                    #{label}
                  </span>
                );
              })}
            </div>
            <div className="relative mt-5 flex gap-5 pr-[50px]">
              {hasValidEndDate && (
                <Tooltip text={'Your campaign will end on this date.'}>
                  <div className="flex items-center gap-[5px]">
                    <img src={CalendarIcon} alt={'calendar'} />
                    <span className="self-end text-[13px] font-semibold">{monthNames[endsAt.getMonth()]}</span>
                    <span className="self-end text-[13px] font-semibold">
                      {endsAt.getDate()}{nth(endsAt.getDate())}
                    </span>
                    <span className="self-end text-[13px] font-semibold">{endsAt.getFullYear()}</span>
                  </div>
                </Tooltip>
              )}
              <div className="block border-r border-dashed border-[#14617e]" />
              {campaignData.price > 0 && !campaignData.is_free && currentETHPrice && (
                <div className="flex items-center">
                  <span className="flex items-center font-medium">
                    <EthIcon className="h-5 w-5" />
                    {(campaignData.price / currentETHPrice).toFixed(2)}
                  </span>
                  <span className="ml-[5px] self-center text-xs">{`$${campaignData.price}`}</span>
                </div>
              )}
              {!campaignData.price && !campaignData.is_free && (
                <div className="flex items-center">
                  <p className="text-sm">This NFT doesn't have set price</p>
                </div>
              )}
              {campaignData.is_free === true && (
                <div className="flex items-center">
                  <p className="text-sm text-emerald-400">This NFT is free</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};

export default SingleCampaign;
