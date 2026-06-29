import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginAuthUser, userForgotPassword } from '../../../api/requests/Auth';
import { getApiErrorMessage } from '../../../utils/apiError';
import { login } from '../../../store/authSlice';
import { ForgotPassword } from '../ForgotPassword/ForgotPassword';
import {
  authActionBtn,
  authInput,
  alertError,
  glassPanel,
  switchGlassBtn,
} from '../../../components/ui';
import { cn } from '../../../components/ui/cn';

import { CompanyLogo } from '../../../components/micro/CompanyLogo';
import ConnexionIcon from '../../../assets/img/connexion.png';
import AddAccount from '../../../assets/img/add-account.png';

const switchText = 'text-lg font-medium leading-tight text-slate-300';
const switchHeading = 'text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl';

const roleBlockClass =
  'flex flex-1 flex-col items-center justify-center px-8 py-10 max-md:items-start max-md:px-[50px]';

export const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.value.user);

  const [showForgotPassword, setShowForgotPassword] = React.useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = React.useState(false);
  const [loginData, setLoginData] = React.useState({});
  const [formErrorLogin, setFormErrorLogin] = React.useState('');
  const [formErrorForgot, setFormErrorForgot] = React.useState('');
  const [mobileView, setMobileView] = React.useState(false);

  React.useEffect(() => {
    if (user && user.confirmed) {
      navigate(!user.wallet ? '/dashboard' : '/wallet');
    }
  }, [user, navigate]);

  const onValueChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const onAuthLogin = (e) => {
    e.preventDefault();
    loginAuthUser({ ...loginData })
      .then(({ user: u, token }) => {
        if (location?.state?.redirect) {
          localStorage.setItem('token', token);
          dispatch(login({ user: u }));
          navigate(location.state.redirect);
          return;
        }
        if (u.wallet && !u.confirmed) {
          setFormErrorLogin('You must confirm your wallet account before you can login.');
          return;
        }
        if (!u.wallet && !u.is_superadmin && !u.confirmed) {
          setFormErrorLogin('You must confirm your email address before you can login.');
          return;
        }
        localStorage.setItem('token', token);
        dispatch(login({ user: u }));
        if (u.is_superadmin) {
          navigate('/admin');
        } else if (u.wallet) {
          navigate('/wallet');
        } else {
          navigate('/dashboard');
        }
      })
      .catch((error) => setFormErrorLogin(getApiErrorMessage(error, 'Login failed')));
  };

  const onForgotPassword = (e) => {
    e.preventDefault();
    userForgotPassword({ email: loginData.email })
      .then(() => setShowResetPasswordModal(true))
      .catch((error) => setFormErrorForgot(getApiErrorMessage(error, 'Could not send recovery link')));
  };

  return (
    <div className="relative min-h-screen bg-brand-gradient">
      <div
        className="pointer-events-none absolute inset-0 bg-mesh-gradient opacity-90"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(99_102_241/0.35),transparent_50%)]"
        aria-hidden
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="hidden h-10 w-full border-b border-slate-800/80 bg-slate-950/40 backdrop-blur-sm max-md:block">
          <div className="flex h-full items-center justify-between px-5">
            <CompanyLogo variant="nav" className="shrink-0 !text-base" />
            <button
              type="button"
              className="flex cursor-pointer items-center border-none bg-transparent"
              onClick={() => setMobileView(!mobileView)}
            >
              <span className="mr-2.5 text-[13px] uppercase text-slate-300">
                {mobileView ? 'Create an account' : 'Connect'}
              </span>
              <img src={mobileView ? AddAccount : ConnexionIcon} alt="" className="h-[26px] w-[26px]" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 max-md:min-h-[calc(100vh-40px)]">
          <div
            className={cn(
              'flex w-1/2 flex-col border-r border-slate-800/50 max-md:w-full',
              mobileView ? 'max-md:hidden' : ''
            )}
          >
            <section className={roleBlockClass}>
              <p className={switchText}>I AM A</p>
              <h2 className={switchHeading}>CONSUMER</h2>
              <p className={cn(switchText, 'max-md:text-lg')}>I WANT NFT</p>
              <button
                type="button"
                className={cn(switchGlassBtn, 'mt-5 max-md:text-base')}
                onClick={() => navigate('/auth/register/wallet')}
              >
                Register with wallet
              </button>
            </section>

            <div className="mx-8 border-t border-slate-700/40 max-md:mx-[50px]" aria-hidden />

            <section className={roleBlockClass}>
              <p className={switchText}>I AM A</p>
              <h2 className={switchHeading}>BRAND</h2>
              <p className={cn(switchText, 'max-md:text-lg')}>I WANT TO DISTRIBUTE NFT</p>
              <button
                type="button"
                className={cn(switchGlassBtn, 'mt-5 max-md:text-base')}
                onClick={() => navigate('/auth/register/user')}
              >
                Create an account
              </button>
            </section>
          </div>

          <div
            className={cn(
              'flex w-1/2 items-center justify-center px-6 py-10 max-md:w-full',
              mobileView === false ? 'max-md:hidden' : ''
            )}
          >
            <div className={cn('w-full max-w-md', glassPanel)}>
              {!showForgotPassword ? (
                <div className="animate-slide-up">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary">Welcome back</p>
                  <h3 className="mb-6 text-2xl font-bold text-slate-100">Sign in</h3>
                  {formErrorLogin && <div className={`mb-4 ${alertError}`}>{formErrorLogin}</div>}
                  <form onSubmit={onAuthLogin} className="space-y-4">
                    <div>
                      <input
                        type="text"
                        name="email"
                        className={authInput}
                        placeholder="Enter your email"
                        onChange={onValueChange}
                      />
                    </div>
                    <div>
                      <input
                        type="password"
                        name="password"
                        className={authInput}
                        placeholder="Enter your password"
                        onChange={onValueChange}
                      />
                      <div className="mt-2 text-right">
                        <button
                          type="button"
                          className="border-none bg-transparent text-sm font-medium text-primary hover:text-button-text"
                          onClick={() => {
                            setFormErrorForgot('');
                            setFormErrorLogin('');
                            setShowForgotPassword(true);
                          }}
                        >
                          Forgot password?
                        </button>
                      </div>
                    </div>
                    <button type="submit" className={`w-full ${authActionBtn}`}>
                      Sign in
                    </button>
                  </form>
                </div>
              ) : (
                <div className="animate-slide-up">
                  <h3 className="mb-2 text-2xl font-bold text-slate-100">Reset password</h3>
                  <p className="mb-6 text-sm text-slate-400">Enter the email associated with your account</p>
                  <form onSubmit={onForgotPassword} className="space-y-4">
                    <input
                      type="email"
                      name="email"
                      className={authInput}
                      placeholder="Enter your email"
                      onChange={onValueChange}
                    />
                    {formErrorForgot && <div className={alertError}>{formErrorForgot}</div>}
                    <div className="text-right">
                      <button
                        type="button"
                        className="border-none bg-transparent text-sm font-medium text-primary hover:text-button-text"
                        onClick={() => {
                          setFormErrorForgot('');
                          setFormErrorLogin('');
                          setShowForgotPassword(false);
                        }}
                      >
                        Back to login
                      </button>
                    </div>
                    <button type="submit" className={`w-full ${authActionBtn}`}>
                      Send recovery link
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-20 shrink-0 border-t border-slate-800/60 bg-slate-950/80 px-4 py-4 text-center text-sm text-slate-500">
          <Link to="/explore" className="font-medium text-cyan-400 hover:text-cyan-300 hover:underline">
            Explore marketplaces & game lounge
          </Link>
          <span className="mx-2 text-slate-600">·</span>
          <span>No login required</span>
        </div>
      </div>

      <ForgotPassword
        show={showResetPasswordModal}
        closeModal={() => {
          setShowResetPasswordModal(false);
          setShowForgotPassword(false);
        }}
        email={loginData.email}
      />
    </div>
  );
};
