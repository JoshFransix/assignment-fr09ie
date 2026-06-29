import moment from 'moment';
import React from 'react';
import DataTable from 'react-data-table-component';

import DashContent from '../../../../components/micro/DashContent';
import { useCurrentEthPrice } from '../../../../hooks/GetEthPrice';
import { darkTableStyles as tableStyles } from '../../../../components/ui/dataTableTheme';

import BackIcon from '../../../../assets/icons/back-icon.png';
import NoImage from '../../../../assets/img/no-image.png';

const asArray = (value) => (Array.isArray(value) ? value : []);

const sortByCreatedAtDesc = (items) =>
  [...items].sort((a, b) => new Date(b?.created_at) - new Date(a?.created_at));

const formatUsdPrice = (price) => {
  const amount = Number(price);
  return Number.isFinite(amount) ? `$ ${amount.toFixed(2)}` : 'N/A';
};

const formatMaticPrice = (price, maticUsd) => {
  const amount = Number(price);
  const rate = Number(maticUsd);
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || rate <= 0) {
    return '';
  }
  return `${(amount / rate).toFixed(4)} MATIC`;
};

const PriceCell = ({ price, isFree, maticUsd }) => {
  if (isFree) {
    return 'Free NFT';
  }
  if (price == null || price === '') {
    return 'N/A';
  }
  return (
    <div className="eth-pricing">
      <p>{formatUsdPrice(price)}</p>
      <p>{formatMaticPrice(price, maticUsd)}</p>
    </div>
  );
};

export const LeadView = ({ data, closeView }) => {
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;
  const nfts = asArray(data?.nfts);
  const campaigns = sortByCreatedAtDesc(
    asArray(data?.campaigns).length > 0
      ? data.campaigns
      : data?.campaign
        ? [data.campaign]
        : []
  );

  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 shadow-card sm:p-8">
            <button
              type="button"
              onClick={closeView}
              className="mb-6 flex cursor-pointer items-center text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              <img src={BackIcon} alt="back icon" className="mr-2 inline" />
              Leads
            </button>

            <div className="flex flex-wrap gap-6">
              <div className="min-w-[280px] flex-1 space-y-1 text-sm text-slate-300">
                <p>ID : {data?._id}</p>
                <p>First Name : {data?.first_name}</p>
                <p>Last Name : {data?.last_name}</p>
                <p>Email : {data?.email}</p>
                <p>Phone Number : {data?.phone}</p>
                <p>Acquired NFT : {nfts.length > 0 ? 'Yes' : 'No'}</p>
              </div>
              <div className="border-l border-slate-600 pl-6">
                <img
                  className="h-36 w-36 rounded-xl border border-slate-600 object-cover"
                  src={data?.image ? `${process.env.REACT_APP_API}/uploads/${data?.image}` : NoImage}
                  alt={data?.campaign?.name || 'Lead'}
                  width="150"
                  height="150"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            </div>

            <div className="mt-5">
              <DataTable
                columns={[
                  {
                    name: 'Date',
                    selector: (row) => moment(row?.created_at).format('DD/MM/YY'),
                  },
                  {
                    name: 'Campaign Name',
                    selector: (row) => row?.name || 'N/A',
                  },
                  {
                    name: 'NFT Name',
                    selector: (row) => row?.nft?.name || 'N/A',
                  },
                  {
                    name: 'Price',
                    cell: (row) => (
                      <PriceCell
                        price={row?.nft?.price}
                        isFree={row?.nft?.is_free}
                        maticUsd={currentETHPrice}
                      />
                    ),
                  },
                ]}
                data={campaigns}
                keyField="_id"
                customStyles={tableStyles}
                pagination
                paginationRowsPerPageOptions={[10, 25, 50, 100]}
                paginationPerPage={10}
              />
            </div>
          </div>
        </div>
      </div>
    </DashContent>
  );
};
