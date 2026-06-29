import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';

import { loginAuthUser } from '../../api';
import { login } from '../../store/authSlice';
import { getInitialNft } from '../../store/nftSlice';
import { getApiErrorMessage } from '../../utils/apiError';
import { ApiAxios } from '../../api/Api';

function normalizeNft(payload) {
  const nft = payload?.nft || payload;
  return nft?._id ? nft : null;
}

const WaitingList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const user = useSelector((state) => state?.auth?.value?.user);
  const { email, id: campaignId } = useParams();

  const [apiError, setApiError] = useState(null);
  const [claimError, setClaimError] = useState(null);
  const [apiFetching, setApiFetching] = useState(false);
  const [claimedNft, setClaimedNft] = useState(null);
  const [claimReady, setClaimReady] = useState(false);
  const [minting, setMinting] = useState(false);

  const reserveNft = React.useCallback(async () => {
    if (!campaignId) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setClaimError({
        claim: 'Session expired. Log in again with the email you used for this campaign.',
      });
      setClaimReady(false);
      return;
    }

    setApiFetching(true);
    setClaimError((prev) => (prev?.success ? prev : null));

    try {
      const { data } = await ApiAxios.post('/nfts/claim', { campaign_id: campaignId });
      const nft = normalizeNft(data);
      if (!nft) {
        throw new Error('Invalid NFT response from server');
      }
      setClaimedNft(nft);
      setClaimReady(true);
      setClaimError({ success: 'Your NFT is reserved. Click below to complete claiming.' });
    } catch (error) {
      const message = getApiErrorMessage(
        error?.response?.data || error,
        'Could not reserve NFT for this campaign'
      );
      setClaimError({ claim: message });
      setClaimReady(false);
    } finally {
      setApiFetching(false);
    }
  }, [campaignId]);

  useEffect(() => {
    if (!campaignId || !user) {
      return;
    }

    if (!user?.confirmed && user?.wallet) {
      navigate('/auth/create-wallet', {
        state: {
          confirmed: true,
          redirect: location.pathname,
        },
      });
      return;
    }

    if (claimedNft?._id) {
      setClaimReady(true);
      return;
    }

    reserveNft();
  }, [campaignId, user?._id, claimedNft?._id, navigate, location.pathname, reserveNft, user]);

  const handleMint = async () => {
    const nftId = claimedNft?._id;
    if (!nftId) {
      setClaimError({ mint: 'No NFT to claim. Contact campaign support.', success: null });
      return;
    }

    if (!localStorage.getItem('token')) {
      setClaimError({
        mint: 'Session expired. Log in again, then return to this page.',
        success: null,
      });
      return;
    }

    setMinting(true);
    setClaimError((prev) => ({ success: prev?.success }));

    try {
      const { data } = await ApiAxios.post('/nfts/mint', { id: nftId });
      const notification = data?.notification;
      if (notification?.type && toast[notification.type]) {
        toast[notification.type](notification.message, {
          autoClose: 10000,
          closeButton: false,
        });
      } else {
        toast.success('NFT claimed successfully!');
      }
      await dispatch(getInitialNft({}));
      navigate('/wallet', { state: { openNfts: true, claimedNftId: nftId } });
    } catch (error) {
      setClaimError({
        mint: getApiErrorMessage(error?.response?.data || error, 'Mint failed'),
        success: null,
      });
    } finally {
      setMinting(false);
    }
  };

  const handleUserLogin = (e) => {
    e.preventDefault();
    setApiError(null);

    loginAuthUser({ email: e.target.email.value, password: e.target.password.value })
      .then((res) => {
        if (res?.token) {
          localStorage.setItem('token', res.token);
        }
        dispatch(login({ user: res.user }));
      })
      .catch((error) => {
        setApiError(getApiErrorMessage(error, 'Login failed'));
      });
  };

  if (!user) {
    return (
      <div className="auth-shell w-full page-enter">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
          <h1>Claim your NFT</h1>
          <h2 className="mt-2 text-lg font-normal text-white/80">
            Sign in with the email you used for this campaign.
          </h2>

          <form onSubmit={handleUserLogin} className="mt-8 w-full max-w-md px-4">
            {apiError && (
              <div className="mb-4 w-full rounded border border-[#f5c6cb] bg-[#f8d7da] px-5 py-3 text-sm text-[#721c24]">
                {apiError}
              </div>
            )}

            <input type="hidden" name="email" value={email} />

            <div className="mb-6 w-full text-left">
              <label htmlFor="password" className="mb-2 block text-white">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                required
                className="w-full rounded-lg border border-white/30 bg-white/10 px-4 py-3 text-white"
                autoFocus
              />
            </div>

            <button className="btn-outline-white w-full" type="submit">
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell w-full page-enter">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
        <h1 className="font-bold">Hello {user?.first_name}!</h1>
        {(claimError?.claim || claimError?.mint) && (
          <div className="mt-4 w-full rounded border border-[#f5c6cb] bg-[#f8d7da] px-5 py-3 text-sm text-[#721c24]">
            {claimError.claim || claimError.mint}
          </div>
        )}

        <div className="mt-8 rounded-lg border-2 border-white/60 p-8">
          {apiFetching && !claimReady ? (
            <div className="loading-spinner center" />
          ) : (
            <>
              {claimError?.success && (
                <h3 className="mb-4 text-white">{claimError.success}</h3>
              )}
              {claimedNft?.name && (
                <p className="mb-4 text-white/80">
                  NFT: <strong>{claimedNft.name}</strong>
                </p>
              )}

              {claimError?.claim && !claimReady && (
                <button
                  type="button"
                  className="btn-outline-white mb-4"
                  onClick={reserveNft}
                  disabled={apiFetching}
                >
                  Try again
                </button>
              )}

              <button
                type="button"
                onClick={handleMint}
                className="btn-action"
                disabled={!claimReady || minting}
              >
                {minting ? 'Completing claim…' : 'Complete claim & go to wallet'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WaitingList;
