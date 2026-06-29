import moment from 'moment';
import React, {useContext} from 'react';
import DataTable from 'react-data-table-component';

import DashContent from '../../../../components/micro/DashContent';
import { useCurrentEthPrice } from '../../../../hooks/GetEthPrice';
import { darkTableStyles as tableStyles } from '../../../../components/ui/dataTableTheme';

import BackIcon from '../../../../assets/icons/back-icon.png';
import {ModalContext} from "../../../../context/ModalContext";
import { kybApproval } from '../../../../api';

const asArray = (value) => (Array.isArray(value) ? value : []);

const sortByCreatedAtDesc = (items) =>
  [...items].sort((a, b) => new Date(b?.created_at) - new Date(a?.created_at));

const formatKeywords = (keywords) => {
  if (Array.isArray(keywords)) {
    return keywords.join(', ') || 'N/A';
  }
  if (typeof keywords === 'string' && keywords.trim()) {
    return keywords;
  }
  return 'N/A';
};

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

export const BrandView = ({ data, closeView, backLabel = 'Brands' }) => {
  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;
  const user = data?.user ?? data;
  const isKybRecord = data?.state != null && data?.user != null;
  const kybId = isKybRecord ? data._id : user?._id;
  const campaigns = sortByCreatedAtDesc(asArray(user?.campaigns));
  const nfts = sortByCreatedAtDesc(asArray(user?.nfts));

  const { setContent, handleOpen, handleClose } = useContext(ModalContext);

  const handleAccept = () => {
    kybApproval(kybId, { state: 'accepted' })
      .then(() => closeView())
      .catch((err) => console.error(err?.message || err));
  };

  const handleBlock = () => {
    kybApproval(kybId, { state: 'blocked' })
      .then(() => closeView())
      .catch((err) => console.error(err?.message || err));
  };

  const showPopup = () => {
    setContent(
      <form onSubmit={handleReject} className="w-full space-y-6">
        <div className="w-full">
          <label className="form-field-label" htmlFor="message">
            Please describe the errors to help the user fixing it
          </label>
          <textarea
            id="message"
            name="message"
            required
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-900/80 p-3 text-sm text-slate-100 outline-none focus:border-primary"
            rows={5}
          />
        </div>

        <button className="btn-outline-white w-full" type="submit">
          Send message
        </button>
      </form>
    );

    handleOpen();
  }

  const handleReject = (e) => {
    e.preventDefault();

    kybApproval(kybId, { state: 'rejected', message: e.target[0].value })
      .then(() => closeView())
      .catch((err) => console.error(err?.message || err));

    handleClose();
  }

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
            {backLabel}
          </button>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-1 text-sm text-slate-300">
              <p>ID : {user?._id}</p>
              <p>First Name : {user?.first_name}</p>
              <p>Last Name : {user?.last_name}</p>
              <p>Email : {user?.email}</p>
              <p>Phone Number : {user?.phone}</p>
            </div>
            <div className="border-l border-slate-600 pl-6 text-right text-sm text-slate-300">
              <p>Company Name : {user?.company}</p>
              <p>Location : {user?.company_location}</p>
              <p>
                Website :{' '}
                <a href={`https://${user?.company_website}`} target="_blank" rel="noreferrer">
                  {user?.company_website}
                </a>
              </p>
            </div>
          </div>

          {/* <div className="mt-5">
            <p className="mb-3">
              <strong>Campaign Description</strong>
            </p>

            <div dangerouslySetInnerHTML={{ __html: data?.campaign?.content }} />
          </div> */}

          <div className="mt-8">
            <p className="mb-3 text-base font-semibold text-slate-100">
              Campaigns
            </p>

            <DataTable
              columns={[
                {
                  name: 'Date',
                  selector: (row) => moment(row?.created_at).format('DD/MM/YY'),
                },
                {
                  name: 'Status',
                  selector: (row) => row?.status?.toUpperCase() || 'N/A',
                },
                {
                  name: 'Name',
                  selector: (row) => row?.name || 'N/A',
                },
                {
                  name: 'Keywords',
                  selector: (row) => formatKeywords(row?.keywords),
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
                {
                  name: 'Leads',
                  selector: (row) => row?.leads?.length || 'N/A',
                },
                {
                  name: 'Minted',
                  selector: (row) => row?.nft?.mintedCount || 'N/A',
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

          <div className="mt-8">
            <p className="mb-3 text-base font-semibold text-slate-100">
              NFTs
            </p>

            <DataTable
              columns={[
                {
                  name: 'Date',
                  selector: (row) => moment(row?.created_at).format('DD/MM/YY'),
                },
                {
                  name: 'Status',
                  selector: (row) => row?.status?.toUpperCase() || 'N/A',
                },
                {
                  name: 'Name',
                  selector: (row) => row?.name || 'N/A',
                },
                {
                  name: 'Price',
                  cell: (row) => (
                    <PriceCell price={row?.price} isFree={row?.is_free} maticUsd={currentETHPrice} />
                  ),
                },
                {
                  name: 'Minted',
                  selector: (row) => row?.mintedCount || 'N/A',
                },
              ]}
              data={nfts}
              keyField="_id"
              customStyles={tableStyles}
              pagination
              paginationRowsPerPageOptions={[10, 25, 50, 100]}
              paginationPerPage={10}
            />
          </div>

          {isKybRecord && (
            <div className="mt-[30px] flex justify-center gap-4">
              <button type="button" onClick={handleBlock} className="btn-ghost disabled:opacity-50">
                Block user
              </button>
              <button type="button" onClick={showPopup} className="btn-action disabled:opacity-50">
                Reject user
              </button>
              <button type="button" onClick={handleAccept} className="btn-action">
                Accept user
              </button>
            </div>
          )}
          </div>
        </div>
      </div>
    </DashContent>
  );
};
