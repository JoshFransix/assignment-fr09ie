import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { getCampaignBySlug, loginAuthUser, loginLeadAndAssignCampaign, registerNewCampaignUser } from '../../../api';
import { ModalContext } from '../../../context/ModalContext';
import { login } from '../../../store/authSlice';
import { RegisterWithCampaignForm } from './components/Form';
import { Header } from './components/Header';
import { ReportScamModalContent } from './components/ReportScamModal';
import { alertError, alertSuccess, cardSurface, authActionBtn } from '../../../components/ui';
import { getCampaignPublicStatus, buildClaimPath } from '../../../utils/campaignPublicStatus';

import DraftIcon from '../../../assets/icons/icon-draft.png';
import { FlagIcon } from '../../../assets/icons';
import ExploreTeaser from '../../../components/Explore/ExploreTeaser';
import { Link } from 'react-router-dom';

export const RegisterWithCampaign = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { setContent, handleOpen, handleClose } = React.useContext(ModalContext);
  const user = useSelector((state) => state.auth?.value?.user);

  const [campaign, setCampaign] = React.useState(null);
  const [apiError, setApiError] = React.useState(null);
  const [formSuccess, setFormSuccess] = React.useState(false);
  const [registeredEmail, setRegisteredEmail] = React.useState(null);
  const [waitlistMode, setWaitlistMode] = React.useState(false);

  const loginRequired =
    campaign?.status?.toLowerCase() === 'draft' && (!user || user._id !== campaign.user_id);

  const publicStatus = campaign ? getCampaignPublicStatus(campaign) : null;

  React.useEffect(() => {
    getCampaignBySlug(slug?.toLocaleLowerCase())
      .then((res) => setCampaign(res?.campaign || res?.data || res))
      .catch((err) => {
        console.error(err);
        navigate('/auth/login');
      });
  }, [slug, navigate]);

  const finishRegistration = (account, res) => {
    const email = account?.email || res?.user?.email;
    const canClaim = res?.can_claim ?? publicStatus?.canClaim;

    setRegisteredEmail(email);
    setWaitlistMode(!canClaim);

    if (canClaim && email && campaign?._id) {
      navigate(buildClaimPath(email, campaign._id), {
        state: { openNfts: true },
      });
      return;
    }

    setFormSuccess(true);
  };

  const handleSubmit = (data) => {
    const allData = { campaign_id: campaign._id, ...data };

    const formData = new FormData();
    Object.keys(allData).forEach((key) => {
      if (key === 'fields') {
        formData.append(key, JSON.stringify(allData[key]));
        return;
      }
      formData.append(key, allData[key]);
    });

    if (formData.has('_id')) {
      loginLeadAndAssignCampaign(formData)
        .then((res) => {
          if (res?.token) {
            localStorage.setItem('token', res.token);
          }
          const account = res?.user || res?.lead;
          dispatch(login({ user: account }));
          finishRegistration(account, res);
        })
        .catch((error) => {
          setApiError(error?.message || 'Could not sign in');
        });
    } else {
      registerNewCampaignUser(formData)
        .then((res) => {
          const account = res?.user || res?.lead;
          if (res?.token) {
            localStorage.setItem('token', res.token);
          }
          dispatch(login({ user: account }));
          finishRegistration(account, res);
        })
        .catch((error) => {
          setApiError(error?.message || error?.error || 'Registration failed');
        });
    }
  };

  const handleReportModal = () => {
    handleOpen();
    setContent(<ReportScamModalContent campaign_id={campaign._id} closeModal={handleClose} />);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();

    loginAuthUser({
      email: e.target.email.value,
      password: e.target.password.value,
    })
      .then(({ user: loggedInUser }) => {
        if (loggedInUser._id !== campaign.user_id) {
          setApiError('Only owner of this campaign can be logged in, please try again.');
          return;
        }
        dispatch(login({ user: loggedInUser }));
        setApiError(null);
      })
      .catch((error) => {
        setApiError(error?.message || 'Login failed');
      });
  };

  if (!campaign) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mesh-gradient text-slate-400">
        Loading campaign…
      </div>
    );
  }

  const registrationClosed =
    campaign?.preview || !publicStatus?.canRegister || publicStatus?.isRefused || publicStatus?.isEnded;

  return (
    <div className="min-h-screen bg-mesh-gradient px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {campaign?.preview && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/40 px-4 py-2 text-sm text-amber-100">
            <img src={DraftIcon} alt="" width="12" height="12" />
            Draft preview — consumer registration is disabled.
          </div>
        )}

        {publicStatus?.isPendingReview && (
          <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-100">
            <p>This campaign is pending admin review. Check back once it is approved and live.</p>
            <p className="mt-2">
              <Link to="/explore#rest-room" className="font-medium text-cyan-300 underline-offset-2 hover:underline">
                Visit the game lounge
              </Link>
              {' '}while you wait—no login required.
            </p>
          </div>
        )}

        {publicStatus?.canRegister && !publicStatus?.canClaim && (
          <div className="mb-4 rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-4 py-3 text-sm text-cyan-100">
            {publicStatus.registrationMessage}
          </div>
        )}

        <Header campaign={campaign} />

        {loginRequired ? (
          <div className={cardSurface}>
            <h2 className="mb-6 text-xl font-semibold text-white">Brand login required</h2>
            <form onSubmit={handleAdminLogin} className="space-y-6">
              {apiError && <div className={alertError}>{apiError}</div>}
              <div>
                <label htmlFor="email" className="mb-2 block text-sm text-slate-300">
                  Email
                </label>
                <input id="email" name="email" type="email" required className="form-input w-full" />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-sm text-slate-300">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="form-input w-full"
                  autoFocus
                />
              </div>
              <button type="submit" className="btn-action">
                Login
              </button>
            </form>
          </div>
        ) : (
          <>
            {!formSuccess && publicStatus?.canRegister && (
              <>
                <p className="mb-4 text-right text-xs text-slate-500">* All fields are mandatory</p>
                {campaign.content && (
                  <div
                    className="campaign-prose mb-8 rounded-xl border border-slate-700/60 bg-slate-900/50 p-6 text-slate-300 [&_p]:mb-4 [&_p]:leading-relaxed [&_p]:break-words"
                    dangerouslySetInnerHTML={{ __html: campaign.content }}
                  />
                )}
              </>
            )}

            {apiError && <div className={`${alertError} mb-6`}>{apiError}</div>}

            {publicStatus?.isEnded && !loginRequired && (
              <div className={`${cardSurface} text-center`}>
                <h2 className="text-xl font-semibold text-white">This campaign has ended</h2>
                <p className="mt-3 text-slate-400">
                  Thank you to all participants. Check your email for claim instructions.
                </p>
                <ExploreTeaser title="Explore in the meantime" className="text-left" />
              </div>
            )}

            {registrationClosed && !publicStatus?.isEnded && !loginRequired && (
              <div className={`${cardSurface} text-center`}>
                <h2 className="text-xl font-semibold text-white">Registration closed</h2>
                <p className="mt-3 text-slate-400">{publicStatus?.registrationMessage}</p>
                <ExploreTeaser title="While you wait" className="text-left" />
              </div>
            )}

            {formSuccess && (
              <div className={`${cardSurface} text-center`}>
                <div className={alertSuccess}>
                  <p className="font-medium">You&apos;re registered!</p>
                </div>
                {waitlistMode ? (
                  <>
                    <p className="mt-4 text-slate-400">
                      We saved your spot. When the campaign goes <strong className="text-white">live</strong>,
                      return to this page or use your claim link to collect your NFT.
                    </p>
                    {registeredEmail && campaign?._id && (
                      <p className="mt-4 break-all text-xs text-slate-500">
                        Bookmark: {window.location.origin}
                        {buildClaimPath(registeredEmail, campaign._id)}
                      </p>
                    )}
                    <button
                      type="button"
                      className={`${authActionBtn} mt-6`}
                      onClick={() => navigate('/auth/login')}
                    >
                      Sign in later
                    </button>
                    <ExploreTeaser />
                  </>
                ) : (
                  <p className="mt-4 text-slate-400">Redirecting you to claim your NFT…</p>
                )}
              </div>
            )}

            {!registrationClosed && !formSuccess && (
              <>
                <div className={cardSurface}>
                  <RegisterWithCampaignForm campaign={campaign} onSubmit={handleSubmit} />
                </div>
                <button
                  type="button"
                  className="mt-6 flex items-center gap-2 border-none bg-transparent text-sm text-slate-500 hover:text-slate-300"
                  onClick={handleReportModal}
                >
                  <FlagIcon />
                  Report as scam/fraud
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
