import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Reload from '../../assets/img/reload.svg';

const ConfirmEmail = () => {
  const { emailToken } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state?.auth?.value?.user);

  useEffect(() => {
    if (user?.confirmed) {
      navigate(user.wallet ? '/wallet' : '/dashboard');
      return undefined;
    }

    const timer = setTimeout(() => {
      navigate('/auth/login', {
        state: {
          emailConfirmDemo:
            'Email confirmation is not enabled in the local demo. Sign in with your account instead.',
        },
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [emailToken, user, navigate]);

  return (
    <div className="auth-shell flex min-h-screen flex-col">
      <div className="border-b border-slate-800 bg-slate-900/90 px-6 py-8 md:px-12">
        <h1 className="font-poppins text-2xl font-semibold text-white sm:text-3xl">BLAIEXS</h1>
      </div>
      <div className="flex flex-1 w-full items-center justify-center px-6 py-16">
        <div className="max-w-xl text-center">
          <h2 className="font-poppins text-3xl font-semibold tracking-tight text-white">
            We need to confirm you’re human.
          </h2>
          <p className="mt-9 text-base text-slate-400">Thanks for helping us keep the bots away.</p>
          <p className="mt-5 text-base text-slate-400">
            Please stand by while we are checking your browser...
          </p>
          <div className="mt-10 flex justify-center">
            <img src={Reload} alt="Loading" className="h-12 w-11 animate-spin opacity-80" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmEmail;
