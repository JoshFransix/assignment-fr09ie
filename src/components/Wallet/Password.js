import React, { useState } from 'react';
import PasswordChecklist from 'react-password-checklist';
import { useSelector } from 'react-redux';

import { updatePassword } from '../../api';
import { EyeIcon, CrossedEyeIcon } from '../../assets/icons';

const labelClass = 'form-field-label mb-2';
const fieldClass =
  'form-input';
const actionButtonClass =
  'btn-action';

const UserPassword = () => {
  const [currentPass, setCurrentPass] = useState('');
  const [password, setPassword] = useState('');
  const [passwordAgain, setPasswordAgain] = useState('');
  const [disabledButton, setDisableButton] = useState(true);
  const [formErrors, setFormErrors] = useState([]);
  const [formResult, setFormResult] = useState('');

  const { _id } = useSelector((state) => state?.auth?.value?.user);

  const [showPasswords, setShowPasswords] = useState({
    current_pass: false,
    new_password: false,
    confirm_password: false
  });

  const passwordShowHandler = (type) => {
    setShowPasswords({
      ...showPasswords,
      [type]: !showPasswords[type]
    });
  };

  const saveChanges = async () => {
    if (!disabledButton) {
      const formData = new FormData();
      formData.append('user_id', _id);
      formData.append('current_pass', currentPass);
      formData.append('new_password', password);

      updatePassword(formData)
        .then(() => {
          setFormErrors([]);
          setFormResult('OK');

          setCurrentPass('')
          setPassword('')
          setPasswordAgain('')
        })
        .catch((error) => {
          setFormErrors(['current_pass']);
          setFormResult('KO');
        });
    }
  };

  return (
    <div className="wallet-settings-panel">
      <span className="flex justify-end text-sm text-slate-500">* Required fields</span>
      <div className="flex min-h-[400px] flex-col items-center justify-start gap-5">
        <h3 className="mb-8 self-start text-2xl font-semibold text-slate-100">Edit Password</h3>
        {formResult === 'OK' && (
          <div className="w-full bg-green-600 p-3 text-white">
            Your password has been updated successfully
          </div>
        )}
        {formResult === 'KO' && (
          <div className="w-full p-3 text-[#eb0000]">Changes are not saved due to errors</div>
        )}

        <div className="w-full">
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'current_pass'} className={labelClass}>
              {'Current Password'}
              <span className="text-red-400">*</span>
            </label>
            {formErrors.includes('current_pass') && (
              <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Current password is incorrect</p>
            )}
            <div className="relative">
              <input
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                type={showPasswords.current_pass ? 'text' : 'password'}
                id={'current_pass'}
                name={'v'}
                className={fieldClass}
              />
              {showPasswords.current_pass ? (
                <CrossedEyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('current_pass')}
                />
              ) : (
                <EyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('current_pass')}
                />
              )}
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'new_password'} className={labelClass}>
              {'New Password'}
              <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={showPasswords.new_password ? 'text' : 'password'}
                id={'new_password'}
                name={'new_password'}
                className={fieldClass}
              />
              {showPasswords.new_password ? (
                <CrossedEyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('new_password')}
                />
              ) : (
                <EyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('new_password')}
                />
              )}
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'confirm_password'} className={labelClass}>
              {'Confirm new password'}
              <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                value={passwordAgain}
                onChange={(e) => setPasswordAgain(e.target.value)}
                type={showPasswords.confirm_password ? 'text' : 'password'}
                id={'confirm_password'}
                name={'confirm_password'}
                className={fieldClass}
              />
              {showPasswords.confirm_password ? (
                <CrossedEyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('confirm_password')}
                />
              ) : (
                <EyeIcon
                  className="absolute right-[15px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 cursor-pointer text-slate-400 opacity-70"
                  onClick={() => passwordShowHandler('confirm_password')}
                />
              )}
            </div>
          </div>
        </div>
        <PasswordChecklist
          rules={['minLength', 'specialChar', 'number', 'capital', 'match']}
          minLength={8}
          value={password}
          valueAgain={passwordAgain}
          onChange={(isValid) => setDisableButton(!isValid)}
          iconSize={12}
          style={{ alignSelf: 'flex-start' }}
          className="[&_li]:flex [&_li]:items-center [&_li]:gap-[5px]"
        />
        <div className="flex gap-[15px]">
          <button type="button" disabled={disabledButton} className={actionButtonClass} onClick={saveChanges}>
            Validate
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserPassword;
