
import React, { useContext } from 'react';
import {useDispatch, useSelector} from 'react-redux';
import DashContent from '../micro/DashContent';
import EUCountries from '../../config/euCountries.json';

import web2 from '../../assets/img/psp.png';
import web3 from '../../assets/img/web-3.png';
import openBanking from '../../assets/img/open-banking.png';
import bankCards from '../../assets/img/bank-cards.png';

import { ToastContext } from '../../context/ToastContext';

import { useNavigate} from 'react-router-dom';
import {updateNFT} from "../../store/nftSlice";

const CreateNFTConfirmation = ({ nftData, setNftData, handleDraftNft, handlePublishNft, setCurrentTab, typeConfirmation }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleToast } = useContext(ToastContext);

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

  const handleFinishUpdate=()=>{
    const tempNFT = { ...nftData, status: 'ready', paid: true };
    dispatch(updateNFT(tempNFT));
    handleToast(`Succesfully published ${tempNFT.name}`, 'success');
    navigate('/dashboard/nfts');
  }

  return (
    <DashContent>
      <div className="dash-content-panel">
        <div className="dash-content-inner space-y-8">
          <div className="rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 sm:p-8">
            <div className="flex flex-row flex-wrap gap-8">
              <div className="min-w-[280px] flex-1 text-lg text-slate-200">
                <h3 className="mb-2 font-semibold text-slate-100">
                  Nft Name: <span className="font-normal text-slate-300">{nftData?.name}</span>
                </h3>
                <h3 className="mb-2 font-semibold text-slate-100">
                  Number of copies : <span className="font-normal text-slate-300">{nftData?.copies}</span>
                </h3>
                <h3 className="mb-2 font-semibold text-slate-100">
                  Selling price:{' '}
                  <span className="font-normal text-slate-300">
                    {!nftData.is_free ? ` ${formatNumber(nftData.price)}` : 'Your NFT is free'}
                  </span>
                </h3>
                <h3 className="mb-2 font-semibold text-slate-100">
                  Description: <span className="font-normal text-slate-300">{nftData?.description}</span>
                </h3>
                <p className="text-slate-400">
                  The cost of minting for your NFT will be {nftData.copies} x {formatNumber(3)} ={' '}
                  {formatNumber(nftData.copies * 3)}
                </p>
              </div>
              <div className="min-w-[280px] flex-1">
                <h3 className="mb-4 font-semibold text-slate-100">Preview of your NFT</h3>
                {typeConfirmation === "update" ? <img src={nftData?.image.startsWith('data:') ? nftData?.image : `${process.env.REACT_APP_API}/uploads/` + nftData?.image} alt={'current nft'} className="max-h-64 rounded-xl border border-slate-600" /> :
                  <img src={typeof nftData.image === 'string' && nftData.image.startsWith('data:') ? nftData.image : URL.createObjectURL(nftData.image)} alt={'preview of your NFT'} className="max-h-64 rounded-xl border border-slate-600" />
                }
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 sm:p-8">
            <div className="mx-auto flex max-w-4xl flex-col gap-8 text-center">
              <h3 className="text-xl font-semibold text-slate-100">Payment details</h3>
              <div className="mx-auto flex w-full max-w-xl flex-col gap-4 text-left">
                <div className="flex items-center justify-between border-b border-slate-700 py-3">
                  <span className="text-slate-300">NFT Service Fee</span>
                  <span className="font-semibold text-slate-100">
                    {nftData.copies} x {formatNumber(3)} = {formatNumber(nftData.copies * 3)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-700 py-3">
                  <span className="text-slate-300">Network fee ( include Polygon gas fees )</span>
                  <span className="font-semibold text-slate-100">{formatNumber(fee)}</span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-700 py-3">
                  <span className="text-slate-300">VAT ({vatAmount}%)</span>
                  <span className="font-semibold text-slate-100">{formatNumber(vat)}</span>
                </div>
                <div className="flex items-center justify-between py-3 text-lg font-bold">
                  <span className="text-slate-200">Total to pay</span>
                  <span className="text-slate-100">{formatNumber(total + vat + fee)}</span>
                </div>
              </div>
              <div className="mt-4 text-center">
                <p className="mb-6 text-xl text-slate-200">Please select your payment method</p>
                <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-6">
                  <div className="flex w-[220px] flex-col items-center gap-3 rounded-xl border border-slate-600 bg-slate-900/60 p-5 text-center text-slate-300">
                    <span className="font-semibold text-slate-100">OPEN BANKING</span>
                    <img src={openBanking} alt={'open banking'} />
                    <p>
                      Instant payments from
                      <br /> your bank account
                    </p>
                    <p className="text-sm text-slate-500">Bank transfert less than 35 seconds</p>
                  </div>
                  <div className="flex w-[220px] flex-col items-center gap-3 rounded-xl border border-slate-600 bg-slate-900/60 p-5 text-center text-slate-300">
                    <span className="font-semibold text-slate-100">WEB 2</span>
                    <img src={web2} alt={'web 2 payment'} />
                    <p>Pay with your credit cart</p>
                    <img src={bankCards} className="mt-1" alt={'bank cards'} />
                  </div>
                  <div className="flex w-[220px] flex-col items-center gap-3 rounded-xl border border-slate-600 bg-slate-900/60 p-5 text-center text-slate-300">
                    <span className="font-semibold text-slate-100">WEB 3</span>
                    <img src={web3} alt={'web 3 payment'} />
                    <p>
                      Connect your wallet and <br />
                      pay with cryptos
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                {typeConfirmation === "update" ?
                  <button
                    type="button"
                    onClick={() => setCurrentTab(false)}
                    className="btn-ghost"
                  >
                    Go back
                  </button>
                  :
                  <button
                    type="button"
                    onClick={() => setCurrentTab('info')}
                    className="btn-ghost"
                  >
                    Go back
                  </button>
                }

                <button
                  type="button"
                  onClick={() => handleDraftNft(nftData)}
                  className="btn-action disabled:opacity-50"
                >
                  Save draft
                </button>
                {typeConfirmation === "update" ?
                  <button type="button" className="btn-action disabled:opacity-50" onClick={handleFinishUpdate}>
                    Validate
                  </button>
                :
                  <button type="button" className="btn-action disabled:opacity-50" onClick={() => handlePublishNft(nftData)}>
                    Validate
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashContent>
  );
};

export default CreateNFTConfirmation;
