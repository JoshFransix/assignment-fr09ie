import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { registerWallet } from '../../../api';
import { getApiErrorMessage } from '../../../utils/apiError';
import { IntlTelInputByIp } from '../../../components/IntlTelInputByIp';
import { DatePickerField } from '../../../components/micro/FormComponents';
import { login } from '../../../store/authSlice';
import { ConnectWalletButton } from '../../../components/Wallet/ConnectWalletButton';
import { CrossedEyeIcon, EyeIcon } from '../../../assets/icons';





import {
  authActionBtnFull,
  authInput,
  alertError,
  cardSurface,
  pageTitle,
  pageSubtitle,
  termsCheckbox,
  termsCheckboxLabel,
} from '../../../components/ui';
import { CompanyLogo } from '../../../components/micro/CompanyLogo';

export const RegisterWallet = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const avatarInputRef = React.createRef();
  const [registerData, setRegisterData] = React.useState({});
  const [birthday, setBirthday] = React.useState(null);
  const [formError, setFormError] = React.useState(null);
  const [avatarError, setAvatarError] = React.useState(null);
  const [showPassword, setShowPassword] = React.useState({ password: false, confirm_password: false });

  const handleChange = (e) => {
    const { name, value } = e.target;

    const regex = /^[0-9\b]+$/;
    if (name === 'phone_number' && value && !regex.test(value)) {
      setFormError('Please enter a valid phone number');
      return;
    } else {
      setFormError(null);
    }

    if (name === 'confirm_password') {
      if (registerData.password !== value) {
        setFormError('Passwords must match!');
      } else {
        setFormError(null);
      }
    }

    setRegisterData({ ...registerData, [name]: value });
  };

  const handleBirthdayChange = (value) => {
    setBirthday(value);
    if (!value) {
      setRegisterData((prev) => ({ ...prev, birthday: '' }));
      return;
    }
    const yyyy = value.getFullYear();
    const mm = String(value.getMonth() + 1).padStart(2, '0');
    const dd = String(value.getDate()).padStart(2, '0');
    setRegisterData((prev) => ({ ...prev, birthday: `${yyyy}-${mm}-${dd}` }));
  };

  const handleAvatarUpload = (e) => {
    const extension = e.currentTarget.files[0].name.split('.').pop();
    if(extension === "png" || extension === "jpeg" || extension === "jpg"){
      setAvatarError('');
      setRegisterData({ ...registerData, avatar: e.target.files[0] });
    }
    else{
      setAvatarError('Uploading this file is not allowed')
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (!registerData.birthday) {
      setFormError('Please select your birthday');
      return;
    }

    const formData = new FormData();
    Object.keys(registerData).forEach((key) => {
      if (key === 'confirm_password') {
        return;
      }
      formData.append(key, registerData[key]);
    });

    if (registerData.password !== registerData.confirm_password) {
      setFormError('Passwords must match!');
      return;
    }

    registerWallet(formData)
      .then(({ lead, user }) => {
        const account = lead || user;
        dispatch(login({ user: account }));
        navigate(account?.wallet ? '/wallet' : '/dashboard');
      })
      .catch((error) => {
        setFormError(getApiErrorMessage(error, 'Registration failed'));
      });
  };

  return (
    <div className="auth-shell page-enter">
      <main className="min-h-[calc(100vh-185.66px)]">
        <div className="flex min-h-0 flex-1 flex-col" style={{ minHeight: 'calc(100vh - 106px)' }}>
          <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
            <div className="flex justify-center">
              <div className="w-full max-w-3xl mx-auto">
                <div className="animate-fade-in pb-16 pt-12">
                  <h3 className={`mb-2 ${pageTitle}`}>
                    Sign up for NFT
                  </h3>
                  <p className={pageSubtitle}>
                    Register a consumer account with wallet connectivity and profile credentials.
                  </p>
                  <div className={cardSurface}>
                  <form className="w-full" onSubmit={onSubmit}>
                    {formError && <div className={`w-full ${alertError}`}>{formError}</div>}
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="first_name"
                          id="first_name"
                          type="text"
                          className={authInput}
                          placeholder="First name"
                          required
                          onKeyDown={(e) => /^([^0-9]*)$/i.test(e.key)}
                          onChange={handleChange}
                        />
                      </div>
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="last_name"
                          id="last_name"
                          type="text"
                          className={authInput}
                          placeholder="Last name"
                          required
                          onKeyDown={(e) => /^([^0-9]*)$/i.test(e.key)}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="username"
                          id="username"
                          type="text"
                          className={authInput}
                          placeholder="User name"
                          required
                          onChange={handleChange}
                        />
                      </div>

                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <DatePickerField
                          id="birthday"
                          date={birthday}
                          setDate={handleBirthdayChange}
                          maxDate={new Date()}
                          showMonthYearPicker
                          placeholderText="Birthday (MM-dd-yyyy)"
                          inputClassName={authInput}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="email"
                          id="email"
                          type="email"
                          className={authInput}
                          placeholder="Email address"
                          required
                          onChange={handleChange}
                        />
                      </div>
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <IntlTelInputByIp
                          onPhoneNumberChange={(isValid, number) =>
                            handleChange({ target: { name: 'phone_number', value: number } })
                          }
                          value={registerData.phone_number}
                          placeholder="Phone number"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div style={{ marginBottom: '20px' }} className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <div className="relative">
                          <input
                            name="password"
                            id="password"
                            type={showPassword.password ? 'text' : 'password'}
                            className={`${authInput} pr-11`}
                            placeholder="Password"
                            required
                            pattern="^(?=.*?[A-Z])(?=(.*[a-z]){1,})(?=(.*[\d]){1,})(?=(.*[\W]){1,})(?!.*\s).{8,}$"
                            onInvalid={e => e.target.setCustomValidity('Password must contain at least one number and one uppercase and lowercase letter and special character, and at least 8 or more characters')}
                            onInput={e => e.target.setCustomValidity('')}
                            onChange={handleChange}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 border-none bg-transparent p-0 text-primary"
                            onClick={() => setShowPassword((s) => ({ ...s, password: !s.password }))}
                            aria-label={showPassword.password ? 'Hide password' : 'Show password'}
                          >
                            {showPassword.password ? (
                              <CrossedEyeIcon className="h-[18px] w-[18px]" />
                            ) : (
                              <EyeIcon className="h-[18px] w-[18px]" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div style={{ marginBottom: '20px' }} className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <div className="relative">
                          <input
                            name="confirm_password"
                            id="confirm_password"
                            type={showPassword.confirm_password ? 'text' : 'password'}
                            className={`${authInput} pr-11`}
                            placeholder="Confirm Password"
                            required
                            onInvalid={e => e.target.setCustomValidity('Passwords must match!')}
                            onInput={e => e.target.setCustomValidity('')}
                            pattern="^(?=.*?[A-Z])(?=(.*[a-z]){1,})(?=(.*[\d]){1,})(?=(.*[\W]){1,})(?!.*\s).{8,}$"
                            onChange={handleChange}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 border-none bg-transparent p-0 text-primary"
                            onClick={() => setShowPassword((s) => ({ ...s, confirm_password: !s.confirm_password }))}
                            aria-label={showPassword.confirm_password ? 'Hide password' : 'Show password'}
                          >
                            {showPassword.confirm_password ? (
                              <CrossedEyeIcon className="h-[18px] w-[18px]" />
                            ) : (
                              <EyeIcon className="h-[18px] w-[18px]" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="w-full">
                        <p className="mb-5 text-left text-xs leading-relaxed text-slate-500">
                          Password must contain at least one number and one uppercase and lowercase letter and special
                          character, and at least 8 or more characters
                        </p>
                      </div>
                      <div className="mb-10 flex w-full flex-col gap-4">
                        <input
                          ref={avatarInputRef}
                          accept="image/.png,.jpeg,.jpg"
                          type="file"
                          id="avatar-input-field"
                          hidden
                          onChange={handleAvatarUpload}
                        />
                        <button
                          type="button"
                          id="avatar-input-button"
                          onClick={(e) => {
                            e.preventDefault();
                            avatarInputRef.current.click();
                          }}
                          className={authActionBtnFull}
                        >
                          Add avatar
                        </button>
                        <ConnectWalletButton
                          persist={false}
                          connectedAddress={registerData.wallet_address}
                          onConnected={(address) =>
                            setRegisterData((prev) => ({ ...prev, wallet_address: address }))
                          }
                        />
                        {avatarError ? <p className="text-sm text-[#eb0000]">{avatarError}</p> : null}
                      </div>
                    </div>
                    <div className="w-full mb-0">
                      <span className="hidden" />
                    </div>

                      <div className="mb-6 w-full">
                        <label className={termsCheckboxLabel} htmlFor="terms_conditions">
                          <input
                            type="checkbox"
                            className={termsCheckbox}
                            id="terms_conditions"
                            name="terms_conditions"
                            required
                            onInvalid={(e) =>
                              e.target.setCustomValidity('Please confirm that you are 18 years or older!')
                            }
                            onInput={(e) => e.target.setCustomValidity('')}
                          />
                          <span>
                            I certify that I am 18 years of age or older, I agree to the{' '}
                            <a
                              className="font-medium text-primary hover:text-button-text hover:underline"
                              target="_blank"
                              href="https://blaiexs.io/terms"
                              rel="noreferrer"
                            >
                              Terms
                            </a>
                            , and I have read the{' '}
                            <a
                              className="font-medium text-primary hover:text-button-text hover:underline"
                              target="_blank"
                              href="https://blaiexs.io/privacy"
                              rel="noreferrer"
                            >
                              Privacy Policy
                            </a>
                            .
                          </span>
                        </label>
                      </div>
                      <button type="submit" id="submit" className={`${authActionBtnFull} mb-10`}>
                        Validate
                      </button>
                  </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* <footer style={{ display: 'flex', alignItems: 'center', color: "grey", fontWeight: 600, height: '40px' }}  >
        <span>&copy; 2022 BLAIEXS, SAS, All Rights Reserved</span>
      </footer> */}


        <div className="relative w-full bg-footer-bg">
          <div className="bg-footer-bg px-6 py-10 md:px-10">
            <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
              <ul className="m-0 grid list-none grid-cols-2 items-end gap-8 p-0 max-md:grid-cols-1 max-md:gap-6">
                <li className="flex flex-col items-start gap-2.5">
                  <a className="inline-block" href="/">
                    <CompanyLogo variant="footer" />
                  </a>
                  <p className="text-white">Web3 campaign and NFT distribution platform</p>
                </li>
                <li className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 max-md:justify-start">
                  <a href="https://blaiexs.io/terms" className="text-sm text-white no-underline hover:underline">
                    Terms
                  </a>
                  <a href="https://blaiexs.io/legal" className="text-sm text-white no-underline hover:underline">
                    Legal
                  </a>
                  <a href="https://blaiexs.io/privacy" className="text-sm text-white no-underline hover:underline">
                    Privacy Policy
                  </a>
                  <a href="https://blaiexs.io/antiabuse" className="text-sm text-white no-underline hover:underline">
                    Anti-abuse policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="bg-footer-sub px-6 py-4 text-center md:px-10">
            <p className="m-0 text-sm text-white">© 2022 BLAIEXS, SAS, All Rights Reserved</p>
          </div>
        </div>
      </main>
    </div>
  );
};
