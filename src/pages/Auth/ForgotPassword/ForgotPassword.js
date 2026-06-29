import React, { useState } from 'react';
import { userResetPassword, userSendOtpRequest } from '../../../api';
import PasswordChecklist from 'react-password-checklist';
import { authActionBtn, authInput, otpInput, alertError } from '../../../components/ui';
import { CompanyLogo } from '../../../components/micro/CompanyLogo';
import nextIcon from '../../../assets/img/next-icon.png';
import connectionIcon from '../../../assets/img/connection-icon.png';

export const ForgotPassword = ({ show, closeModal, email }) => {
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [disabledButton, setDisableButton] = useState(true);
  const [showResetPasswordForm, setShowResetPasswordForm] = useState(false);
  const [formError, setFormError] = useState(null);

  const onInputPaste = (e) => {
    e.stopPropagation();
    e.preventDefault();

    const digits = Array.from(e.clipboardData.getData('text/plain')).slice(0, 6);
    const values = ['', '', '', '', '', ''];
    digits.forEach((char, i) => {
      values[i] = char;
    });
    setOtpCode(values);
  };

  const onOtpChange = (e, index) => {
    const value = e.target.value.replace(/\D/g, '').slice(-1);
    const values = [...otpCode];
    values[index] = value;
    setOtpCode(values);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const onOtpKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const onOtpNext = (e) => {
    e.preventDefault();

    userSendOtpRequest({
      email,
      otp: otpCode.join(''),
    })
      .then(() => {
        setShowResetPasswordForm(true);
      })
      .catch((error) => {
        setFormError(error.message);
      });
  };

  const onResetPassword = (e) => {
    e.preventDefault();

    userResetPassword({
      email,
      otp: otpCode.join(''),
      password,
    })
      .then(() => {
        setOtpCode(['', '', '', '', '', '']);
        setShowResetPasswordForm(false);
        closeModal();
      })
      .catch((error) => {
        setFormError(error.message);
      });
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col bg-slate-900/95 backdrop-blur-xl transition-transform duration-500 ease-in-out ${
        show ? 'translate-x-0' : 'pointer-events-none translate-x-full'
      }`}
      aria-hidden={!show}
    >
      <div className="flex items-center justify-between px-6 py-5 md:px-10 md:py-8">
        <a className="inline-block" href="/">
          <CompanyLogo variant="auth" />
        </a>
        <button
          type="button"
          className="flex items-center gap-2 border-none bg-transparent font-arial text-base text-white no-underline"
          onClick={closeModal}
        >
          <img src={connectionIcon} alt="" className="h-5 w-5" />
          Connection
        </button>
      </div>

      {!showResetPasswordForm ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 text-center text-white">
          <h3 className="mb-3 font-poppins text-3xl font-medium md:text-4xl">Reset your password</h3>
          <p className="mb-8 max-w-md font-arial text-base text-white/90">
            Enter the verification code received on your email
          </p>

          {formError && <p className={`mb-4 w-full max-w-md ${alertError}`}>{formError}</p>}

          <form className="mb-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3" onSubmit={onOtpNext}>
            {otpCode.map((digit, index) => (
              <input
                key={index}
                className={otpInput}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="0"
                maxLength={1}
                autoFocus={index === 0}
                onPaste={onInputPaste}
                value={digit}
                onChange={(e) => onOtpChange(e, index)}
                onKeyDown={(e) => onOtpKeyDown(e, index)}
              />
            ))}
            <button
              type="submit"
              className="ml-1 flex h-14 w-14 items-center justify-center rounded-xl border-none bg-action p-0 shadow-md shadow-indigo-500/25 transition hover:bg-button-text hover:shadow-lg"
              aria-label="Continue"
            >
              <img src={nextIcon} alt="" className="h-6 w-6" />
            </button>
          </form>

          <button
            type="button"
            className="mb-10 border-none bg-transparent font-arial text-sm text-white underline"
            onClick={() => setFormError(null)}
          >
            I did not receive anything, resend me the code
          </button>

          <div className="max-w-lg font-arial text-sm leading-relaxed text-white/80">
            <p>
              The security of your personal information is essential.
              <br />
              We therefore verify that you are indeed at the origin of this request.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 text-white">
          <h3 className="mb-8 text-center font-poppins text-3xl font-medium">Please enter your new password.</h3>
          <form className="flex w-full max-w-md flex-col gap-4" onSubmit={onResetPassword}>
            <input
              id="new-pass"
              className={authInput}
              type="password"
              placeholder="New password"
              required
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <input
              id="confirm-new-pass"
              className={authInput}
              type="password"
              placeholder="Confirm new password"
              autoComplete="new-password"
              onChange={(e) => setPasswordAgain(e.target.value)}
            />
            {formError && <p className={alertError}>{formError}</p>}
            <p className="text-sm text-white/90">New password must contain:</p>
            <PasswordChecklist
              rules={['minLength', 'specialChar', 'number', 'capital', 'match']}
              minLength={8}
              value={password}
              valueAgain={passwordAgain}
              onChange={(isValid) => setDisableButton(!isValid)}
              iconSize={12}
              className="text-left text-sm text-white [&_li]:flex [&_li]:items-center [&_li]:gap-1.5"
            />
            <button
              disabled={disabledButton}
              className={`mt-2 w-full ${authActionBtn}`}
              type="submit"
            >
              Validate
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
