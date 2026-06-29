import React, {useContext, useState} from 'react';
import { useSelector } from 'react-redux';
import { ApiAxios } from '../../api/Api';

import { ModalContext } from '../../context/ModalContext';

const modalActionButtonClass =
  'btn-outline-white disabled:opacity-50';
const outlinedActionButtonClass =
  'btn-outline-muted';

const ValidatePasswordModal = ({ nextStep }) => {
  const { _id } = useSelector((state) => state?.auth?.value?.user);

  const [password, setPassword] = React.useState(null);
  const [formResult, setFormResult] = useState('');

  const onUserValidation = async () => {
    const { data } = await ApiAxios.post('/validate-user-password', {
      user_id: _id,
      password
    });

    if (data?.isValid) {
      setFormResult('');
      nextStep();
    } else {
      setFormResult('KO');
    }
  };

  return (
    <>
      <div className="w-full text-center">
        <h2>Confirm your password</h2>

        {formResult === 'KO' && (
          <p className="mt-[5px] block flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Password is incorrect</p>
        )}

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          id={'confirm_password'}
          placeholder="Enter your password"
          name={'password'}
          className="form-input my-5 w-full max-w-xs"
        />
      </div>
      <div className="flex justify-center gap-[30px]">
        <button
          type="button"
          className={modalActionButtonClass}
          disabled={!password}
          onClick={onUserValidation}>
          Validate Password
        </button>
      </div>
    </>
  );
};

const ExportWalletModal = () => {
  const userData = useSelector((state) => state?.auth?.value?.user);

  return (
    <>
      <div className="w-full text-center">
        <h2>Wallet Exported</h2>

        <textarea
          className="form-input my-6 w-full resize-none font-mono text-xs"
          readOnly
          rows={7}
          cols={50}>
          {userData?.wallet_private_key}
        </textarea>
      </div>
      <div className="flex justify-center gap-[30px]">
        <button
          type="button"
          className={modalActionButtonClass}
          onClick={() => {
            navigator.clipboard.writeText(userData.wallet_private_key);
          }}>
          Copy to clipboard
        </button>
        <button
          type="button"
          className={modalActionButtonClass}
          onClick={() => {
            const dataStr =
              'data:text/json;charset=utf-8,' +
              encodeURIComponent(
                JSON.stringify({
                  private_key: userData.wallet_private_key
                })
              );

            const aTag = document.createElement('a');
            aTag.setAttribute('href', dataStr);
            aTag.setAttribute('download', `${userData?.first_name}-wallet.json`);

            document.body.appendChild(aTag);
            aTag.click();
            aTag.remove();
          }}>
          Download as file
        </button>
      </div>
    </>
  );
};

const ExportWallet = () => {
  const { setContent, handleOpen } = useContext(ModalContext);

  const handleUserValidation = () => {
    handleOpen();
    setContent(<ValidatePasswordModal nextStep={handleExportWallet} />);
  };

  const handleExportWallet = () => {
    setContent(<ExportWalletModal />);
  };

  return (
    <div className="wallet-settings-panel">
      <div className="flex min-h-0 flex-col items-start justify-center gap-5">
        <h3 className="text-2xl font-semibold text-slate-100">Export Wallet</h3>

        <h4 className="text-lg font-semibold text-amber-400">Warning: Never disclose this file.</h4>

        <p className="text-slate-300">Anyone with your private file can steal any assets held in this wallet.</p>

        <p className="text-slate-400">
          By exporting your wallet you confirm to understand the related security risks and accept
          that BLAIEXS can not be held liable for any loss of funds.
        </p>

        <div className="mt-[15%] flex self-center gap-[15px]">
          <button type="button" onClick={handleUserValidation} className={outlinedActionButtonClass}>
            Export Wallet
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportWallet;
