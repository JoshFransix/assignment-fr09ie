import React, { useContext, useRef, useState } from 'react';

import { useDispatch } from 'react-redux';
import { createNFT } from '../../store/nftSlice';
import { useNavigate } from 'react-router-dom';
import { ToastContext } from '../../context/ToastContext';

import CreateNFTInfo from '../../components/NFT/CreateInfo';
// import CreateNFTPricing from '../../components/NFT/CreatePricing';
import CreateNFTConfirmation from '../../components/NFT/CreateConfirmation';
import CreateNFTSubscriptions from '../../components/NFT/CreateSubscriptions';
import CreateNFTPacks from '../../components/NFT/CreatePacks';
// import CreateNFTPayment from '../../components/NFT/CreatePayment';

import { PageHeader } from '../../components/PageHeader';
import { useNftTabCounts } from '../../hooks/useNftTabCounts';

const CreateNFT = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleToast } = useContext(ToastContext);

  const [currentTab, setCurrentTab] = useState('info');
  const [nftData, setNftData] = useState({});
  const savingRef = useRef(false);

  const handleDraftNft = async (nftVal) => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      await dispatch(createNFT({ ...nftVal, status: 'draft', paid: false })).unwrap();
      navigate('/dashboard/nfts');
      handleToast(`Succesfully saved ${nftVal.name}`, 'success');
    } catch {
      handleToast('Could not save NFT draft', 'error');
    } finally {
      savingRef.current = false;
    }
  };

  const handlePublishNft = async (nftVal) => {
    if (savingRef.current) return;
    savingRef.current = true;
    try {
      const tempNFT = { ...nftVal, status: 'ready', paid: true };
      await dispatch(createNFT(tempNFT)).unwrap();
      navigate('/dashboard/nfts');
      handleToast(`Succesfully published ${tempNFT.name}`, 'success');
    } catch {
      handleToast('Could not publish NFT', 'error');
    } finally {
      savingRef.current = false;
    }
  };

  const nftCounts = useNftTabCounts();

  const tabs = {
    draft: {
      name: 'Draft NFTS',
      onClick: () => navigate('/dashboard/nfts'),
      count: nftCounts.draft
    },
    live: {
      name: 'Live NFTS',
      onClick: () => navigate('/dashboard/nfts'),
      count: nftCounts.live
    },
    info: {
      name: 'Create NFT (NFT Infos)',
      title: 'CREATE NFT',
      hidden: true
    },
    // pricing: {
    //   title: 'NFT PRICING',
    //   name: 'Create NFT (NFT Pricing)',
    //   hidden: true
    // },
    confirmation: {
      title: 'NFT PAYMENT',
      name: 'Create NFT (Confirmation)',
      hidden: true
    },
    subscription: {
      title: 'NFT SUBSCRIPITON',
      name: 'Create NFT (Subscription)',
      hidden: true
    },
    packs: {
      title: 'NFT PACKS',
      name: 'Create NFT (Packs)',
      hidden: true
    },
    // payment: {
    //   title: 'PAYMENT',
    //   name: 'Create NFT (Payment)',
    //   hidden: true
    // }
  };

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <PageHeader
        tabs={tabs}
        currentTab={currentTab}
        setCurrentTab={() => {}}
        title={tabs[currentTab]?.title}
        description="Configure NFT metadata, supply limits, pricing, and deployment settings for the selected campaign."
      />

      {currentTab === 'info' && (
        <CreateNFTInfo
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          setCurrentTab={setCurrentTab}
        />
      )}
      {/* {currentTab === 'pricing' && (
        <CreateNFTPricing
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          setCurrentTab={setCurrentTab}
        />
      )} */}
      {currentTab === 'confirmation' && (
        <CreateNFTConfirmation
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          handlePublishNft={handlePublishNft}
          setCurrentTab={setCurrentTab}
          typeConfirmation="insert"
        />
      )}
      {currentTab === 'subscription' && (
        <CreateNFTSubscriptions
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          setCurrentTab={setCurrentTab}
        />
      )}
      {currentTab === 'packs' && (
        <CreateNFTPacks
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          setCurrentTab={setCurrentTab}
        />
      )}
      {/* {currentTab === 'payment' && (
        <CreateNFTPayment
          nftData={nftData}
          setNftData={setNftData}
          handleDraftNft={handleDraftNft}
          setCurrentTab={setCurrentTab}
        />
      )} */}
    </main>
  );
};

export default CreateNFT;
