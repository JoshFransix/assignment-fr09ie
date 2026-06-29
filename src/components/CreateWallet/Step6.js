import React from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import congratsImage from '../../assets/img/congrats-image.png';

const Step6 = () => {
  const user = useSelector((state) => state?.auth?.value?.user);
  const navigate = useNavigate();
  const location = useLocation();

  const finishWallet = (e) => {
    e.preventDefault();

    if (location?.state?.redirect) {
      navigate(location.state.redirect);
      return;
    }

    navigate('/wallet', {
      state: {
        firstLogin: true,
      },
    });
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-4 py-10 text-center text-white">
      <div className="mt-8 cursor-pointer rounded-lg border-2 border-white/60 p-8">
        <div style={{ flexDirection: 'column' }} className="flex flex-col items-center gap-4 text-center">
          <img src={congratsImage} alt={'congrats'} />
          <h3>{user?.first_name}</h3>
          <p className="text-lg">
            Wallet provisioning is complete. <br />
            Your BLAIEXS wallet is <span>ready for on-chain operations.</span>
          </p>
        </div>
        <button onClick={finishWallet} className="mt-6 btn-action">
          Continue to dashboard
        </button>
      </div>
    </div>
  );
};

export default Step6;
