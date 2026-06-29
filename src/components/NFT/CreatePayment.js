import React from 'react';
import { useSelector } from 'react-redux';

import DashContent from '../micro/DashContent';
import EUCountries from '../../config/euCountries.json';

import web2 from '../../assets/img/psp.png';
import web3 from '../../assets/img/web-3.png';
import openBanking from '../../assets/img/open-banking.png';
import bankCards from '../../assets/img/bank-cards.png';

const CreateNFTPayment = ({ nftData, setNftData, handleDraftNft, setCurrentTab }) => {
  const user = useSelector((state) => state.auth?.value?.user);
  
  const isCountryEU = EUCountries.some(
    (country) => user?.company_location.includes(country) || country.includes(user?.company_location)
  );

  const vatAmount = isCountryEU ? 20 : 0;
  let total = 3 * nftData.copies;
  let vat = (vatAmount / 100) * total;
  let fee = (15 / 100) * total;

  const formatNumber = (number) => {
    number = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(number);

    return number;
  };

  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 text-center shadow-card sm:p-8">
          <h3 className="text-xl font-semibold text-slate-100">Payment details</h3>
          <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-600 py-3">
              <span className="text-slate-300">NFT Service Fee</span>
              <span className="font-semibold text-slate-100">
                {nftData.copies} x {formatNumber(3)} = {formatNumber(nftData.copies * 3)}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-600 py-3">
              <span className="text-slate-300">Network fee ( include Polygon gas fees )</span>
              <span className="font-semibold text-slate-100">{formatNumber(fee)}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-600 py-3">
              <span className="text-slate-300">VAT ({vatAmount}%)</span>
              <span className="font-semibold text-slate-100">{formatNumber(vat)}</span>
            </div>
            <div className="flex items-center justify-between border-b-0 py-3 text-lg font-bold">
              <span className="text-slate-300">Total to pay</span>

              <span className="font-semibold text-white">{formatNumber(total + vat + fee)}</span>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="mb-6 text-xl text-slate-200">Please select your payment method</p>
            <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-6">
              <div className="flex w-[220px] flex-col items-center gap-3 rounded-lg border border-slate-600 bg-slate-900/50 p-5 text-center text-sm text-slate-300">
                <span className="font-semibold text-slate-100">OPEN BANKING</span>
                <img src={openBanking} alt="" />
                <p>
                  Instant payments from
                  <br /> your bank account
                </p>
                <p className="text-sm text-slate-500">Bank transfert less than 35 seconds</p>
              </div>
              <div className="flex w-[220px] flex-col items-center gap-3 rounded-lg border border-slate-600 bg-slate-900/50 p-5 text-center text-sm text-slate-300">
                <span className="font-semibold text-slate-100">WEB 2</span>
                <img src={web2} alt="" />
                <p>Pay with your credit cart</p>
                <img src={bankCards} className="mt-1" alt="" />
              </div>
              <div className="flex w-[220px] flex-col items-center gap-3 rounded-lg border border-slate-600 bg-slate-900/50 p-5 text-center text-sm text-slate-300">
                <span className="font-semibold text-slate-100">WEB 3</span>
                <img src={web3} alt="" />
                <p>
                  Connect your wallet and <br />
                  pay with cryptos
                </p>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                type={'button'}
                onClick={() => {
                  setCurrentTab('confirmation');
                }}
                className="btn-outline-white"
              >
                Go back
              </button>
              <button
                onClick={() => {
                  handleDraftNft(nftData);
                }}
                className="btn-action disabled:opacity-50"
              >
                {'Save draft'}
              </button>
              <button className="btn-action disabled:opacity-50" onClick={() => setCurrentTab('finish')}>
                {'Validate'}
              </button>
          </div>
          </div>
        </div>
      </div>
    </DashContent>
  );
};

export default CreateNFTPayment;
