import React, { useEffect, useCallback, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getInitialNft } from '../../store/nftSlice';
import { getInitialCampaigns } from '../../store/campaignSlice';

// Compionents
import WalletSidebar from '../../components/Wallet/Sidebar';
import SingleNFT from '../../components/Wallet/SingleNFT';
import SingleCampaign from '../../components/Wallet/SingleCampaign';
import UserAccount from '../../components/Wallet/UserAccount';
import UserPassword from '../../components/Wallet/Password';
// HELPER
import { useCurrentEthPrice } from '../../hooks/GetEthPrice';

// Icons
import { CompanyLogo } from '../../components/micro/CompanyLogo';
import MetaMaskLogo from '../../assets/img/metamask-logo.png';
import SearchIcon from '../../assets/img/SEARCH.png';
import { WalletConnectIcon, XIconLight } from '../../assets/icons';
import ExportWallet from '../../components/Wallet/ExportWallet';
import ChatComponent from '../../components/ChatComponents/Chat';
import { Loading } from '../../components/Wallet/Loading';
import { useLocation, useNavigate } from 'react-router-dom';
import { useWalletConnect } from '../../hooks/useWalletConnect';

const WalletPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { connect, connecting, error: walletError, isAvailable, walletAddress } = useWalletConnect();
  const hasLinkedWallet = Boolean(walletAddress);

  // Reducers
  const userData = useSelector((state) => state.auth.value.user);
  const nfts = useSelector((state) => state.nft.nfts);
  const draftCampaigns = useSelector((state) => state.campaigns.draft);
  const liveCampaigns = useSelector((state) => state.campaigns.live);
  const campaigns = useMemo(() => {
    const byId = new Map();
    [...liveCampaigns, ...draftCampaigns].forEach((campaign) => {
      if (campaign?._id) {
        byId.set(campaign._id, campaign);
      }
    });
    return [...byId.values()];
  }, [liveCampaigns, draftCampaigns]);

  const currentETHPrice = useCurrentEthPrice()?.MATIC?.USD;

  // State
  const [currentTab, setCurrentTab] = useState('nfts');
  const [isNavigation, setIsNavigation] = useState('');
  const [activeSearch, setActiveSearch] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = React.useState(0.7);

  React.useEffect(() => {
    const loadingInterval = setInterval(() => {
      if (loading * 1 > 0) {
        setLoading(parseFloat(loading - 0.2).toFixed(1));
      }
    }, 300);

    return () => {
      clearInterval(loadingInterval);
    };
  }, [loading]);

  useEffect(() => {
    dispatch(getInitialNft({}));
  }, [dispatch]);

  useEffect(() => {
    if (userData?._id) {
      dispatch(getInitialCampaigns({}));
    }
  }, [dispatch, userData?._id]);

  useEffect(() => {
    if (!userData) {
      return;
    }
    if (state?.openNfts) {
      setCurrentTab('nfts');
      setLoading(0);
      return;
    }
    if (hasLinkedWallet) {
      if (currentTab === 'create') {
        setCurrentTab('nfts');
      }
      setLoading(0);
    } else {
      setCurrentTab('create');
      setLoading(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasLinkedWallet, userData?._id, state?.openNfts]);

  const handleMetaMaskConnect = async () => {
    const address = await connect();
    if (address) {
      setCurrentTab('nfts');
      setIsNavigation('');
    }
  };

  const handleSearchEnter = useCallback(
    (event) => {
      const { key } = event;
      if (key === 'Enter' && activeSearch && searchInput !== '') {
        dispatch(getInitialCampaigns({ name: searchInput }));
        setSearched(true);
      }
    },
    [activeSearch, searchInput, dispatch]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleSearchEnter);
    return () => {
      window.removeEventListener('keydown', handleSearchEnter);
    };
  }, [handleSearchEnter]);

  const showWalletPicker =
    currentTab === 'create' && !hasLinkedWallet && isNavigation === '' && !state?.openNfts;

  return (
    <main className="min-h-screen bg-mesh-gradient text-white">
      {showWalletPicker ? (
        <div className="fixed inset-0 z-50 flex min-h-screen w-full flex-col items-center justify-center overflow-y-auto bg-wallet-select bg-cover bg-center px-4 py-10 text-white">
          <h2 className="text-2xl font-semibold">Select a wallet</h2>
          <p className="mt-2 text-center text-white/80">
            Connect a wallet to receive and manage your NFTs.
          </p>
          {walletError && (
            <p className="mt-4 max-w-lg text-center text-sm text-red-300">{walletError}</p>
          )}
          <div className="mt-10 flex w-full max-w-6xl flex-wrap justify-center gap-5">
                <div className="relative flex flex-[1_1_30%] min-w-[260px] max-w-[320px]">
                  <button
                    type="button"
                    onClick={() => navigate('/auth/create-wallet')}
                    className="relative flex h-[350px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border-[3px] border-solid border-white/50 bg-transparent p-[30px] text-center text-white transition hover:border-white"
                  >
                    <CompanyLogo variant="card" className="mb-4 shrink-0" />
                    <h3 className="text-lg font-semibold">BLAIEXS wallet</h3>
                    <p className="mt-2 text-sm text-white/80">
                      Generate a new custodial wallet with a recovery phrase.
                    </p>
                    <span className="mt-4 text-sm font-medium underline">Create wallet</span>
                  </button>
                </div>
                <div className="relative flex flex-[1_1_30%] min-w-[260px] max-w-[320px]">
                  <button
                    type="button"
                    disabled={connecting || !isAvailable}
                    onClick={handleMetaMaskConnect}
                    className="relative flex h-[350px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border-[3px] border-solid border-white/50 bg-transparent p-[30px] text-center text-white transition hover:border-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <img src={MetaMaskLogo} alt="MetaMask" className="mb-4 max-h-20" />
                    <h3 className="text-lg font-semibold">MetaMask</h3>
                    <p className="mt-2 text-sm text-white/80">
                      {isAvailable
                        ? 'Connect your existing browser wallet.'
                        : 'Install MetaMask to use this option.'}
                    </p>
                    <span className="mt-4 text-sm font-medium underline">
                      {connecting ? 'Connecting…' : 'Connect'}
                    </span>
                  </button>
                </div>
                <div className="relative flex flex-[1_1_30%] min-w-[260px] max-w-[320px]">
                  <button
                    type="button"
                    disabled={connecting || !isAvailable}
                    onClick={handleMetaMaskConnect}
                    className="relative flex h-[350px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border-[3px] border-solid border-white/50 bg-transparent p-[30px] text-center text-white transition hover:border-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <WalletConnectIcon className="mb-4 h-16 w-16" />
                    <h3 className="text-lg font-semibold">Browser wallet</h3>
                    <p className="mt-2 text-sm text-white/80">
                      Uses your installed extension (same as MetaMask).
                    </p>
                    <span className="mt-4 text-sm font-medium underline">
                      {connecting ? 'Connecting…' : 'Connect'}
                    </span>
                  </button>
                </div>
          </div>
        </div>
      ) : (
        <div className="flex min-h-screen w-full flex-col overflow-hidden lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col font-poppins lg:flex-row">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Loading loading={loading} token={walletAddress} />

            {loading * 1 <= 0 && (
              <>
                {currentTab === 'nfts' && isNavigation === '' && (
                  <div className="pb-8 pt-6">
                    <header className="mb-6 px-4 sm:px-6">
                      <h1 className="text-2xl font-semibold text-white">My NFTs</h1>
                      <p className="mt-1 text-sm text-slate-400">
                        {nfts.length === 0
                          ? 'No collectibles yet — claim an NFT from a campaign to see it here.'
                          : `${nfts.length} collectible${nfts.length === 1 ? '' : 's'} in your wallet`}
                      </p>
                    </header>
                    {nfts.length > 0 &&
                      nfts.map((item) => (
                        <SingleNFT key={item._id} nft={item} />
                      ))}
                    {state?.firstLogin ? (
                      <div className="mx-4 rounded-xl border border-indigo-500/30 bg-indigo-950/40 p-8 text-center text-lg text-indigo-100">
                        Thank you for creating your BLAIEXS wallet!
                      </div>
                    ) : (
                      nfts.length === 0 && (
                        <div className="mx-4 rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-12 text-center text-slate-400">
                          You do not have any NFTs yet. Register for a live campaign and complete the claim flow.
                        </div>
                      )
                    )}
                  </div>
                )}
                {currentTab === 'campaigns' && isNavigation === '' && (
                  <div className="pb-8 pt-6">
                    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 px-4 sm:px-6">
                      <div>
                        <h1 className="text-2xl font-semibold text-white">Campaigns</h1>
                        <p className="mt-1 text-sm text-slate-400">
                          {campaigns.length === 0
                            ? searched
                              ? 'No campaigns match your search'
                              : 'Campaigns you joined or claimed an NFT from'
                            : `${campaigns.length} campaign${campaigns.length === 1 ? '' : 's'} in your ${searched ? 'search' : 'wallet'}`}
                        </p>
                      </div>
                      <div className="flex items-center justify-end">
                        <span className="mr-4 text-xs font-medium text-slate-400">
                          {searched ? searchInput : 'Search other great campaigns'}
                        </span>
                        <button onClick={() => setActiveSearch((prev) => !prev)} type={'button'}>
                          <img src={SearchIcon} alt={'search'} />
                        </button>
                      </div>
                    </header>
                    <div
                      className={`relative mx-4 overflow-hidden rounded-lg bg-slate-800/80 transition-all duration-300 ${
                        activeSearch ? 'h-[120px]' : 'h-0'
                      }`}
                    >
                      <div
                        className={`flex flex-row flex-wrap items-center justify-center gap-[18px] self-center transition-opacity duration-400 ${
                          activeSearch ? 'flex opacity-100' : 'opacity-0'
                        }`}
                      >
                        <div className="relative flex w-full max-w-[575px] min-w-[200px]">
                          <input
                            onChange={(e) => setSearchInput(e.target.value)}
                            value={searchInput}
                            type={'text'}
                            className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-2.5 text-white placeholder:text-slate-500"
                            placeholder="Search campaigns…"
                          />
                          {searchInput !== '' && (
                            <button
                              type="button"
                              className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center border-none bg-transparent text-slate-400"
                              onClick={() => {
                                dispatch(getInitialCampaigns({}));
                                setSearchInput('');
                                setSearched(false);
                              }}
                            >
                              <XIconLight className="h-[25px] w-[25px]" />
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            dispatch(getInitialCampaigns({ name: searchInput }));
                            setSearched(true);
                          }}
                          className="btn-action"
                        >
                          Search
                        </button>
                      </div>
                      <div
                        onClick={() => setActiveSearch((prev) => !prev)}
                        className={`absolute right-10 top-2.5 cursor-pointer items-center text-white ${
                          activeSearch ? 'flex' : 'hidden'
                        }`}
                      >
                        <XIconLight className="h-[25px] w-[25px]" />
                      </div>
                    </div>
                    {campaigns.length > 0 &&
                      campaigns.map((item) => (
                        <SingleCampaign nfts={nfts} currentETHPrice={currentETHPrice} key={item._id} campaign={item} />
                      ))}
                    {campaigns.length === 0 && (
                      <div className="mx-4 rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-12 text-center text-slate-400">
                        No campaigns yet. Register for a live campaign or claim an NFT to see it here.
                      </div>
                    )}
                  </div>
                )}
                {currentTab === 'friends' && isNavigation === '' && (
                  <div className="flex h-full min-h-[400px] p-4">
                    <ChatComponent />
                  </div>
                )}
                {isNavigation === 'account' && <UserAccount />}
                {isNavigation === 'password' && <UserPassword />}
                {isNavigation === 'export-wallet' && <ExportWallet />}
              </>
            )}
          </div>

          <WalletSidebar
            setIsNavigation={setIsNavigation}
            isNavigation={isNavigation}
            setCurrentTab={setCurrentTab}
            currentTab={currentTab}
          />
        </div>
        </div>
      )}
    </main>
  );
};

export default WalletPage;
