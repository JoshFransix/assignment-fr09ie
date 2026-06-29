import React, { useState } from 'react';
import PasswordChecklist from 'react-password-checklist';
import { useSelector } from 'react-redux';

import NftsNavigation from '../../components/micro/NftsNavigation';
import DashContent from '../../components/micro/DashContent';
import { PageHeader } from '../../components/PageHeader';
import { CrossedEyeIcon, EyeIcon } from '../../assets/icons';
import { updatePassword } from '../../api';
import {
  Label,
  authInput,
  cardSurface,
  AlertBanner,
  FormError,
  authActionBtnFull,
  passwordChecklistClass,
} from '../../components/ui';
import { cn } from '../../components/ui/cn';

const PasswordField = ({
  id,
  label,
  value,
  onChange,
  show,
  onToggle,
  error,
}) => (
  <div className="w-full">
    <Label htmlFor={id} required>
      {label}
    </Label>
    {error && <FormError className="mt-1">{error}</FormError>}
    <div className="relative mt-1">
      <input
        value={value}
        onChange={onChange}
        type={show ? 'text' : 'password'}
        id={id}
        name={id}
        className={cn(authInput, 'pr-11')}
        autoComplete={id === 'current_pass' ? 'current-password' : 'new-password'}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 border-none bg-transparent p-0 text-primary"
        onClick={onToggle}
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? (
          <CrossedEyeIcon className="h-[18px] w-[18px]" />
        ) : (
          <EyeIcon className="h-[18px] w-[18px]" />
        )}
      </button>
    </div>
  </div>
);

const UserSecurity = () => {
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
    confirm_password: false,
  });

  const togglePassword = (type) => {
    setShowPasswords((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const saveChanges = async () => {
    if (disabledButton) return;

    const formData = new FormData();
    formData.append('user_id', _id);
    formData.append('current_pass', currentPass);
    formData.append('new_password', password);

    updatePassword(formData)
      .then(() => {
        setFormErrors([]);
        setFormResult('OK');
        setCurrentPass('');
        setPassword('');
        setPasswordAgain('');
      })
      .catch(() => {
        setFormErrors(['current_pass']);
        setFormResult('KO');
      });
  };

  return (
    <main className="min-h-[calc(100vh-185.66px)] page-enter">
      <div className="flex w-full flex-row flex-wrap overflow-hidden max-md:flex-col">
        <NftsNavigation kyc />
        <DashContent>
          <PageHeader
            tabs={false}
            currentTab="Account Security"
            title="Account security"
            description="Update your password. Use a strong, unique password with at least 8 characters, including uppercase, lowercase, numbers, and symbols."
          />

          <div className="flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10">
            <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
              <div className={cn(cardSurface, 'mx-auto max-w-xl space-y-6')}>
                {formResult === 'OK' && (
                  <AlertBanner variant="success">
                    Your password has been updated successfully.
                  </AlertBanner>
                )}
                {formResult === 'KO' && (
                  <AlertBanner>Changes were not saved. Please check your current password and try again.</AlertBanner>
                )}

                <PasswordField
                  id="current_pass"
                  label="Current password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  show={showPasswords.current_pass}
                  onToggle={() => togglePassword('current_pass')}
                  error={formErrors.includes('current_pass') ? 'Current password is incorrect' : null}
                />

                <PasswordField
                  id="new_password"
                  label="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  show={showPasswords.new_password}
                  onToggle={() => togglePassword('new_password')}
                />

                <PasswordField
                  id="confirm_password"
                  label="Confirm new password"
                  value={passwordAgain}
                  onChange={(e) => setPasswordAgain(e.target.value)}
                  show={showPasswords.confirm_password}
                  onToggle={() => togglePassword('confirm_password')}
                />

                <PasswordChecklist
                  rules={['minLength', 'specialChar', 'number', 'capital', 'match']}
                  minLength={8}
                  value={password}
                  valueAgain={passwordAgain}
                  onChange={(isValid) => setDisableButton(!isValid)}
                  iconSize={12}
                  className={passwordChecklistClass}
                  invalidTextColor="#94a3b8"
                  validTextColor="#34d399"
                  invalidColor="#f87171"
                  validColor="#34d399"
                />

                <button
                  type="button"
                  disabled={disabledButton}
                  className={authActionBtnFull}
                  onClick={saveChanges}
                >
                  Update password
                </button>
              </div>
            </div>
          </div>
        </DashContent>
      </div>
    </main>
  );
};

export default UserSecurity;
