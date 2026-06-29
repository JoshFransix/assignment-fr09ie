import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { registerUser, validateUserCompany } from '../../../api';
import { login } from '../../../store/authSlice';
import { getApiErrorMessage } from '../../../utils/apiError';
import { normalizeWebsite } from '../../../utils/normalizeWebsite';
import { IntlTelInputByIp } from '../../../components/IntlTelInputByIp';
import { CrossedEyeIcon, EyeIcon } from '../../../assets/icons';

import {
  authActionBtnFull,
  authInput,
  authSelect,
  alertError,
  cardSurface,
  pageTitle,
  pageSubtitle,
  termsCheckbox,
  termsCheckboxLabel,
} from '../../../components/ui';
import { CompanyLogo } from '../../../components/micro/CompanyLogo';

export const RegisterUser = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [registerData, setRegisterData] = React.useState({
    company_location: 'United States',
  });
  const [formError, setFormError] = React.useState(null);
  const [showPassword, setShowPassword] = React.useState({ password: false, confirm_password: false });

  const handleChange = (e) => {
    const { name, type } = e.target;
    const value = type === 'checkbox' ? e.target.checked : e.target.value;

    const regex = /^[0-9\b]+$/;
    if (name === 'phone' && value && !regex.test(value)) {
      setFormError('Please enter a valid phone number');
      return;
    }
    setFormError(null);

    if (name === 'confirm_password') {
      if (registerData.password !== value) {
        setFormError('Passwords must match!');
      } else {
        setFormError(null);
      }
    }

    setRegisterData({ ...registerData, [name]: value });
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (registerData.password !== registerData.confirm_password) {
      setFormError('Passwords must match!');
      return;
    }

    if (registerData.agree) {
      if (registerData.company) {
        validateUserCompany({ search: registerData.company })
          .then((res) => {
            if (res.isValid) {
              sendUserRegistration();
            } else {
              throw new Error('Company is not valid!');
            }
          })
          .catch((error) => {
            setFormError(getApiErrorMessage(error, 'Company validation failed'));
          });
      } else {
        sendUserRegistration();
      }
    }
  };

  const sendUserRegistration = () => {
    const formData = {};
    Object.keys(registerData).forEach((key) => {
      if (key === 'confirm_password') {
        return;
      }
      formData[key] = registerData[key];
    });
    if (formData.company_website) {
      formData.company_website = normalizeWebsite(formData.company_website);
    }

    return registerUser(formData)
      .then((res) => {
        if (res?.user) {
          dispatch(login({ user: res.user }));
          navigate('/dashboard');
          return;
        }
        navigate('/auth/login', { state: { registered: true } });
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
              <div className="mx-auto w-full max-w-3xl">
                <div className="animate-fade-in pb-16 pt-12">
                  <h3 className={`mb-2 ${pageTitle}`}>
                    Sign up for NFT
                  </h3>
                  <p className={pageSubtitle}>
                    Create a brand account to manage campaigns, NFT assets, and wallet integrations.
                  </p>
                  <div className={cardSurface}>
                  <form className="w-full" onSubmit={onSubmit}>
                    {formError && (
                      <div className={`mb-4 w-full ${alertError}`}>
                        {formError}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="first_name"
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
                          name="company"
                          type="text"
                          className={authInput}
                          placeholder="Company name"
                          required
                          onChange={handleChange}
                        />
                      </div>
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <select
                          name="job_title"
                          id="job_select"
                          className={authSelect}
                          onChange={handleChange}
                          required
                          defaultValue="CEO"
                        >
                          <option value="CEO">CEO</option>
                          <option value="CFO">CFO</option>
                          <option value="CTO">CTO</option>
                          <option value="CMO">CMO</option>
                          <option value="Director">Director</option>
                          <option value="Sales">Sales</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <IntlTelInputByIp
                          onPhoneNumberChange={(isValid, number) =>
                            handleChange({ target: { name: 'phone', value: number } })
                          }
                          onSelectFlag={(number, flag) => {
                            handleChange({
                              target: {
                                name: 'company_location',
                                value: flag.name,
                              },
                            });
                          }}
                          value={registerData.phone}
                          placeholder="Phone number"
                        />
                      </div>
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="company_location"
                          type="text"
                          className={authInput}
                          placeholder="Company location"
                          id="companyLocation"
                          value={registerData?.company_location ?? ''}
                          readOnly
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="email"
                          type="email"
                          className={authInput}
                          placeholder="Email address"
                          onChange={handleChange}
                          required
                        />
                      </div>
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <input
                          name="company_website"
                          type="text"
                          className={authInput}
                          placeholder="Company website (e.g. https://example.com)"
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-6">
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <div className="relative">
                          <input
                            name="password"
                            type={showPassword.password ? 'text' : 'password'}
                            className={`${authInput} pr-11`}
                            placeholder="Password"
                            required
                            pattern="^(?=.*?[A-Z])(?=(.*[a-z]){1,})(?=(.*[\d]){1,})(?=(.*[\W]){1,})(?!.*\s).{8,}$"
                            onInvalid={(e) =>
                              e.target.setCustomValidity(
                                'Password must contain at least one number and one uppercase and lowercase letter and special character, and at least 8 or more characters'
                              )
                            }
                            onInput={(e) => e.target.setCustomValidity('')}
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
                      <div className="mb-10 w-full md:w-[calc(50%-12px)]">
                        <div className="relative">
                          <input
                            name="confirm_password"
                            type={showPassword.confirm_password ? 'text' : 'password'}
                            className={`${authInput} pr-11`}
                            placeholder="Retype Password"
                            onChange={handleChange}
                            required
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 -translate-y-1/2 border-none bg-transparent p-0 text-primary"
                            onClick={() =>
                              setShowPassword((s) => ({ ...s, confirm_password: !s.confirm_password }))
                            }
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
                    </div>

                    <div className="mb-6 w-full">
                      <label className={termsCheckboxLabel} htmlFor="accept">
                        <input
                          name="agree"
                          type="checkbox"
                          className={termsCheckbox}
                          id="accept"
                          onChange={handleChange}
                          required
                        />
                        <span>
                          I certify that I am 18 years of age or older, I agree to the{' '}
                          <a
                            className="font-medium text-primary hover:text-button-text hover:underline"
                            href="https://blaiexs.io/terms"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Terms
                          </a>
                          , and I have read the{' '}
                          <a
                            className="font-medium text-primary hover:text-button-text hover:underline"
                            href="https://blaiexs.io/privacy"
                            target="_blank"
                            rel="noreferrer"
                          >
                            Privacy Policy
                          </a>
                          .
                        </span>
                      </label>
                    </div>

                    <button type="submit" className={`${authActionBtnFull} mb-4`}>
                      Validate
                    </button>
                  </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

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
