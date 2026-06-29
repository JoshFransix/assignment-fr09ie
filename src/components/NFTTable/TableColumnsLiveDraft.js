import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useCurrentEthPrice } from '../../hooks/GetEthPrice';
import { getInitialCampaigns } from '../../store/campaignSlice';
import NoImage from '../../assets/img/no-image.png';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';

const TableColumnsLiveDraft = () => {
  const dispatch = useDispatch();
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;

  useEffect(() => {
    dispatch(getInitialCampaigns({}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draftColumns = [
    {
      name: 'Image',
      maxWidth: '100px',
      minWidth: '100px',
      selector: (row) => (
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded">
          {row.image ? (
            <img className="h-full w-full object-cover" src={buildUploadUrl(row.image) || NoImage} alt={row.name} />
          ) : (
            <img className="h-full w-full object-cover" src={NoImage} alt={row.name} />
          )}
        </div>
      ),
    },
    {
      name: 'NFT Name',
      maxWidth: '250px',
      minWidth: '200px',
      selector: (row) => row.name,
      whiteSpace: 'initial',
    },
    {
      name: 'Campaign Name',
      maxWidth: '250px',
      minWidth: '200px',
      selector: (row) => {
        if (row.campaign) return row.campaign.name;
        else return 'N/A';
      },
    },
    {
      name: 'Status',
      selector: (row) => {
        if (row.status === 'ready') return 'Ready';
        if (row.status === 'adminApproved') return 'Approved';
        if (row.status === 'draft') return 'Draft';
        if (row.status === 'adminRefused') return 'Refused';
        if (row.status === 'live') return 'Live';
        if (row.status === 'ended') return 'Burned';
        if (row.status === 'underReview') return 'Under review';
        return '';
      },
      maxWidth: '150px',
      minWidth: '80px',
    },
    {
      name: 'Price',
      maxWidth: '180px',
      minWidth: '150px',
      selector: (row) =>
        typeof row.is_free !== 'undefined' && !row.is_free ? (
          <div className="eth-pricing">
            <p>{row.price ? `$ ${row.price.toFixed(2)}` : 'N/A'}</p>
            <p>{row.price ? (row.price / currentETHPrice).toFixed(4) : 'N/A'} MATIC</p>
          </div>
        ) : !row.is_free ? (
          'N/A'
        ) : (
          'Free NFT'
        ),
    },
    {
      name: 'Supply',
      maxWidth: '150px',
      minWidth: '110px',
      selector: (row) => (!row.copies ? 'N/A' : row.copies),
    },
    {
      name: 'Date',
      maxWidth: '180px',
      minWidth: '80px',
      selector: (row) => {
        if (row.created_at) return new Date(row.created_at).toISOString().substring(0, 10);
        return '';
      },
    },
  ];

  return draftColumns;
};

export { TableColumnsLiveDraft };
