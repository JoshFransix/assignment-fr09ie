import React from 'react';
import DataTable from 'react-data-table-component';

import { useCurrentEthPrice } from '../../hooks/GetEthPrice';

import NoImage from '../../assets/img/no-image.png';
import { buildUploadUrl } from '../../api/resolveApiBaseUrl';
import { darkTableStyles as tableStyles } from '../ui/dataTableTheme';

const SuperAdminTable = ({ nfts }) => {
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;

  const SuperAdminColumns = [
    {
      name: 'NFT Name',
      selector: (row) => row?.name || 'N/A',
    },
    {
      name: 'Campaign',
      selector: (row) => row?.campaign?.name || 'N/A',
    },
    {
      name: 'Description',
      selector: (row) => row?.description || 'N/A',
    },
    {
      name: 'Price',
      selector: (row) => {
        if (row && !row.is_free) {
          return (
            <div className="eth-pricing">
              <p>{`${row.price ? `$ ${row.price.toFixed(2)}` : 'N/A'}`}</p>
              <p>{row.price && currentETHPrice ? `${(row.price / currentETHPrice).toFixed(4)} MATIC` : ''}</p>
            </div>
          );
        }

        if (row && row.is_free) {
          return 'Free NFT';
        } else {
          return 'N/A';
        }
      },
    },
    {
      name: 'Supply',
      selector: (row) => row?.copies || 'N/A',
    },
    {
      name: 'Sold',
      selector: (row) => row?.leads?.length || 'N/A',
    },
    {
      name: 'Total',
      selector: (row) => {
        if (row && !row.is_free && row.price && currentETHPrice) {
          const sold = row?.leads?.length || 0;
          const totalUsd = sold * row.price;
          const totalMatic = totalUsd / currentETHPrice;
          return (
            <div className="eth-pricing">
              <p>{`$ ${totalUsd.toFixed(2)}`}</p>
              <p>{`${totalMatic.toFixed(4)} MATIC`}</p>
            </div>
          );
        }
        return row?.is_free ? 'Free NFT' : 'N/A';
      },
    },
    {
      name: 'NFT Image',
      selector: (row) => (
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded">
          {row?.image ? (
            <img className="h-full w-full object-cover" src={buildUploadUrl(row.image) || NoImage} alt={row.name} />
          ) : (
            <img className="h-full w-full object-cover" src={NoImage} alt={row.name} />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/90 shadow-card">
      <DataTable
        responsive
        columns={SuperAdminColumns}
        data={nfts}
        customStyles={tableStyles}
        pagination
        paginationRowsPerPageOptions={[5, 10]}
        paginationPerPage={10}
      />
    </div>
  );
};

export default SuperAdminTable;
