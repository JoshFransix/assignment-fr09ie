import React, { useState, useEffect } from 'react';
import moment from 'moment';
import Modal from 'react-modal';
import { useSelector } from 'react-redux';
import DataTable from 'react-data-table-component';
import { useCurrentEthPrice } from '../../hooks/GetEthPrice';
import { modalClassNames } from '../../context/ModalContext';
import { NavLink } from 'react-router-dom';

import NoImage from '../../assets/img/no-image.png';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';
import { darkTableStyles as tableStyles } from '../ui/dataTableTheme';

const actionBtnClass =
  'rounded-lg border border-slate-600 bg-slate-800/80 px-2 py-1.5 text-xs font-medium text-indigo-200 transition-colors hover:border-indigo-400 hover:bg-slate-700 hover:text-white';

const formatKeyword = (keyword) =>
  typeof keyword === 'string' ? keyword : keyword?.word || '—';

const formatCampaignStatus = (status) => {
  switch (status) {
    case 'adminApproval':
      return 'Under review';
    case 'adminApproved':
      return 'Approved';
    case 'ready':
      return 'Ready';
    case 'live':
      return 'Live';
    case 'adminRefused':
      return 'Refused';
    case 'draft':
      return 'Draft';
    case 'finished':
    case 'ended':
      return 'Ended';
    default:
      return status || '—';
  }
};

const statusBadgeClass = (status) => {
  switch (status) {
    case 'adminApproval':
      return 'bg-amber-500/20 text-amber-200 ring-amber-400/40';
    case 'adminApproved':
    case 'ready':
      return 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40';
    case 'live':
      return 'bg-cyan-500/20 text-cyan-200 ring-cyan-400/40';
    case 'adminRefused':
      return 'bg-red-500/20 text-red-200 ring-red-400/40';
    default:
      return 'bg-slate-600/40 text-slate-300 ring-slate-500/40';
  }
};

const formatNftPrice = (nft, currentETHPrice) => {
  if (!nft) return '—';
  if (nft.is_free) return 'Free NFT';
  const price = Number(nft.price);
  if (!Number.isFinite(price)) return 'N/A';
  return (
    <div className="eth-pricing">
      <p>{`$ ${price.toFixed(2)}`}</p>
      {currentETHPrice ? <p>{`${(price / currentETHPrice).toFixed(4)} MATIC`}</p> : null}
    </div>
  );
};

const SuperAdminTable = ({ setOpenApprove, setOpenReject, setSelectedCampaign }) => {
  const allCampaigns = useSelector((state) => state.campaigns.superUser);
  const sortedCampaigns = React.useMemo(
    () =>
      [...allCampaigns].sort((a, b) => {
        const priority = (status) => (status === 'adminApproval' ? 0 : 1);
        const byPriority = priority(a.status) - priority(b.status);
        if (byPriority !== 0) return byPriority;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }),
    [allCampaigns]
  );
  const allNfts = useSelector((state) => state.nft.nfts);
  const [viewCampaignData, setViewCampaignData] = useState({});
  const [showCampaign, setShowCampaign] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [showImage, setShowImage] = useState(false);
  const [viewNFTData, setViewNFTData] = useState({});

  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;

  useEffect(() => {
    if (viewCampaignData?.nft) {
      setViewNFTData(viewCampaignData.nft);
      return;
    }
    if (viewCampaignData?.nft_id && allNfts.length > 0) {
      const tempNFT = allNfts.find((item) => item._id === viewCampaignData.nft_id);
      setViewNFTData(tempNFT || {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showCampaign, viewCampaignData, allNfts]);

  const SuperAdminColumns = [
    {
      name: 'Date',
      selector: (row) => moment(row.created_at).format('DD/MM/YY'),
    },
    {
      name: 'Campaign Name',
      minWidth: '200px',
      selector: (row) => 
      (
        <div>
          {row?.name ? (
            <a
              href={`/auth/register/campaign/${row.slug}`}
              className="text-cyan-400 hover:text-cyan-300"
              style={{ display: 'block' }}
              target="_blank"
              rel="noreferrer"
            >
              {row.name}
            </a>
          ) : (
            'N/A'
          )}
        </div>
      ),
    },
    {
      name: 'End date',
      selector: (row) => moment(row.ends_at).format('DD/MM/YY'),
    },
    {
      name: 'Keywords',
      selector: (row) => (
        <div>
          {row?.keywords?.length > 0
            ? row.keywords.map((keyword, index) => (
                <p key={`${formatKeyword(keyword)}-${index}`}>- {formatKeyword(keyword)}</p>
              ))
            : 'N/A'}
        </div>
      ),
    },
    {
      name: 'Status',
      minWidth: '120px',
      selector: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${statusBadgeClass(row.status)}`}
        >
          {formatCampaignStatus(row.status)}
        </span>
      ),
    },
    {
      name: 'Owner',
      selector: (row) => {
        const ownerLabel =
          row?.user?.company ||
          [row?.user?.first_name, row?.user?.last_name].filter(Boolean).join(' ') ||
          null;
        return (
          <div>
            {ownerLabel ? (
              <NavLink to="/admin/brands" className="text-cyan-400 hover:text-cyan-300">
                {ownerLabel}
              </NavLink>
            ) : (
              'N/A'
            )}
          </div>
        );
      },
    },
    {
      name: 'NFT Name',
      selector: (row) => row?.nft?.name || 'N/A',
    },
    {
      name: 'NFT Description',
      selector: (row) => row?.nft?.description || 'N/A',
    },
    {
      name: 'NFT Image',
      selector: (row) => (
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded">
          {row?.nft?.image ? (
            <img
              className="h-full w-full object-cover"
              src={buildUploadUrl(row?.nft?.image) || NoImage}
              alt={row?.nft?.name}
              style={{cursor:'pointer'}}
              onClick={() => {
                setShowImage(true)
                setImgSrc(buildUploadUrl(row?.nft?.image))
              }}
            />
          ) : (
            <img className="h-full w-full object-cover" src={NoImage} alt={row?.nft?.name} />
          )}
        </div>
      ),
    },
    {
      name: 'Price',
      selector: (row) => {
        const tiedNFT = row?.nft;

        if (tiedNFT && tiedNFT.is_free) {
          return 'Free NFT';
        }

        if (tiedNFT && !tiedNFT.is_free) {
          return formatNftPrice(tiedNFT, currentETHPrice);
        }

        return 'N/A';
      },
    },
    {
      name: 'Supply',
      selector: (row) => row?.nft?.copies || 'N/A',
    },
    {
      name: 'Leads',
      selector: (row) => row?.nft?.leads?.length || 'N/A',
    },
    {
      name: 'Actions',
      minWidth: '250px',
      selector: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          {row.status === 'adminApproval' && (
            <>
              <button
                type="button"
                className={actionBtnClass}
                onClick={() => {
                  setSelectedCampaign(row);
                  setOpenApprove(true);
                }}
              >
                Approve
              </button>
              <button
                type="button"
                className={actionBtnClass}
                onClick={() => {
                  setSelectedCampaign(row);
                  setOpenReject(true);
                }}
              >
                Reject
              </button>
            </>
          )}
          <button
            type="button"
            className={actionBtnClass}
            onClick={() => {
              setViewCampaignData(row);
              setViewNFTData(row?.nft || {});
              setShowCampaign(true);
            }}
          >
            View campaign
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col">
      <Modal
        isOpen={showImage}
        onRequestClose={() => {
          setShowImage(false);
        }}
        {...modalClassNames}
      >
        <img src={imgSrc} alt="" style={{width:'100%'}}/>
      </Modal>
      <Modal
        isOpen={showCampaign}
        onRequestClose={() => {
          setShowCampaign(false);
          setViewCampaignData({});
        }}
        {...modalClassNames}
      >
        <div className="w-full text-left text-slate-200">
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign Logo:</p>
            <img src={buildUploadUrl(viewCampaignData.logo) || NoImage} alt="Campaign logo" />
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign Banner:</p>
            <img src={buildUploadUrl(viewCampaignData.cover) || NoImage} alt="Campaign banner" />
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign name:</p>
            <p>{viewCampaignData.name}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign title:</p>
            <p>{viewCampaignData.title}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign slug:</p>
            <p>{viewCampaignData.slug}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign keywords:</p>
            <div className="tags">
              {viewCampaignData?.keywords?.length > 0
                ? viewCampaignData.keywords.map((item, index) => (
                    <p key={`${formatKeyword(item)}-${index}`} style={{ fontWeight: 300, textAlign: 'left' }}>
                      - {formatKeyword(item)}
                    </p>
                  ))
                : '—'}
            </div>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign ends at:</p>
            <p>{viewCampaignData?.ends_at && new Date(viewCampaignData.ends_at).toUTCString()}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>Campaign fields:</p>
            <div className="mb-2.5 [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_li]:grid [&_li]:grid-cols-3 [&_li]:gap-1.5 [&_li:first-of-type]:mb-1.5 [&_li:first-of-type]:border-b [&_li:first-of-type]:border-slate-600 [&_li:first-of-type]:pb-1.5 [&_li:first-of-type_span]:font-bold">
              <ul>
                <li>
                  <span> Placeholder </span>
                  <span> Required </span>
                  <span> Type </span>
                </li>
                {viewCampaignData?.fields?.length > 0 &&
                  viewCampaignData.fields.map((item) => (
                    <li key={item.id || item.placeholder}>
                      <span>{item.placeholder}</span>
                      <span>{item.required ? '*' : ''}</span>
                      <span>{item.type}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>NFT Name:</p>
            <p>{viewNFTData?.name}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>NFT Image:</p>
            <img src={buildUploadUrl(viewNFTData?.image) || NoImage} alt="NFT" />
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>NFT Description:</p>
            <p>{viewNFTData?.description || '—'}</p>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>NFT Price:</p>
            <div>{formatNftPrice(viewNFTData, currentETHPrice)}</div>
          </div>
          <div className="mb-1.5 flex justify-between border-b border-slate-600 pb-1.5 last:mb-0 last:border-0 [&_p:first-child]:text-base [&_p:first-child]:font-semibold [&_img]:max-w-[80px]">
            <p>NFT Copies to sell:</p>
            <p>{viewNFTData?.copies ?? '—'}</p>
          </div>
          <div className="mt-8 flex justify-center gap-8">
            <button
              className="btn-outline-white w-full"
              onClick={() => {
                setShowCampaign(false);
                setViewCampaignData({});
              }}
            >
              Ok
            </button>
          </div>
        </div>
      </Modal>
      <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/90 shadow-card">
        <DataTable
          responsive
          columns={SuperAdminColumns}
          data={sortedCampaigns}
          customStyles={tableStyles}
          pagination
          paginationRowsPerPageOptions={[5, 10]}
          paginationPerPage={10}
        />
      </div>
    </div>
  );
};

export default SuperAdminTable;
