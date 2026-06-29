import React, { useEffect, useState, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ToastContext } from '../../context/ToastContext';
import { ethers } from 'ethers';
import { CrossedEyeIcon, CopyIcon } from '../../assets/icons';
import { updateUser } from '../../store/authSlice';
import { linkWalletAddress } from '../../api/requests/Auth';
import { getApiErrorMessage } from '../../utils/apiError';

const Step4 = (props) => {
  const { setCreateWalletStep, phrases, setPhrases } = props;

  const user = useSelector((state) => state?.auth?.value?.user);
  const dispatch = useDispatch();
  const [blurred, setBlurred] = useState(true);
  const [address, setAddress] = useState('');
  const { handleToast } = useContext(ToastContext);

  const addWalletAddress = async () => {
    try {
      const res = await linkWalletAddress(address);
      const updatedUser = res?.user || res?.model || { wallet_address: address };

      dispatch(
        updateUser({
          ...user,
          ...updatedUser,
          wallet_address: updatedUser.wallet_address || address,
        })
      );

      setCreateWalletStep(5);
    } catch (err) {
      handleToast(getApiErrorMessage(err, 'Could not save wallet address'), 'error');
    }
  };

  useEffect(() => {
    const wallet = ethers.Wallet.createRandom();
    setPhrases((wallet.mnemonic?.phrase || wallet.mnemonic).split(' '));
    setAddress(wallet.address);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyHandler = () => {
    const tempPhrases = phrases.join('\n');
    navigator.clipboard.writeText(tempPhrases);
    handleToast('Successfully copied wallet phrases', 'success');
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
      <div className="content-flex">
        <h1 className="mb-6">
          I want my <span>NFT</span>
        </h1>
        <div className="mt-8 rounded-lg border-2 border-white/60 p-8 text-left">
          <h4>Backup your wallet recovery phrase</h4>
          <p>BLAIEXS cannot access your secret recovery phrase. Keep it safe and never share it with anyone else.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <div className={`phrases ${blurred ? 'blurred' : ''}`}>
              {phrases.map((item, i) => (
                <span key={item + i} className="rounded bg-white/20 px-3 py-1.5 text-sm">
                  {item}
                </span>
              ))}
            </div>
            {blurred && (
              <button className="mt-4 text-sm underline" onClick={() => setBlurred(false)}>
                <CrossedEyeIcon />
                <span>Click here to see your catch phrase</span>
              </button>
            )}
          </div>

          {!blurred && (
            <button onClick={() => copyHandler()} className="copy-button">
              <CopyIcon />
            </button>
          )}
        </div>
      </div>
      <button onClick={() => addWalletAddress()} className="btn-action" disabled={blurred}>
        Next
      </button>
    </div>
  );
};

export default Step4;
