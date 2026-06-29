import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { updateWallet } from '../../api';
import { getKeywordById } from '../../api';
import { KeywordsInput } from "../micro/FormComponents";

const labelClass = 'form-field-label mb-2';
const fieldClass =
  'form-input';
const actionButtonClass =
  'btn-action';

const UserAccount = () => {
  const userData = useSelector((state) => state.auth.value.user);

  const avatarInputRef = React.createRef();

  const [singleUser, setSingleUser] = useState({});
  const [keywords, setKeywords] = useState([]);
  const [formErrors, setFormErrors] = useState([]);
  const [formResult, setFormResult] = useState('');

  useEffect(() => {
    if (!userData) return;

    if (localStorage.getItem("singleUser")){
      const savedSingleUser = JSON.parse(localStorage.getItem("singleUser"));
      setSingleUser({
        email: savedSingleUser.email,
        avatar: savedSingleUser.avatar,
        first_name: savedSingleUser.first_name,
        last_name: savedSingleUser.last_name,
        username: savedSingleUser.username,
        email_opt_in: savedSingleUser.email_opt_in,
        commercial_opt_in: savedSingleUser.commercial_opt_in,
      });
    }else{
      setSingleUser({
        email: userData.email,
        avatar: userData.avatar,
        first_name: userData.first_name,
        last_name: userData.last_name,
        username: userData.username,
        email_opt_in: userData.email_opt_in,
        commercial_opt_in: userData.commercial_opt_in,
      });
    }



    if (localStorage.getItem("keywords")) {
      const saved = localStorage.getItem("keywords");
      setKeywords(JSON.parse(saved));
    } else {
      const keywordIds = Array.isArray(userData.keyword_ids) ? userData.keyword_ids : [];
      for (const id of keywordIds) {
        getKeywordById(id)
          .then((res) => {
            setKeywords((prevState) => [...prevState, res.keyword.word]);
          })
          .catch((err) => {
            console.log(err);
          });
      }
    }


  }, [userData]);


  const changeHandler = (e) => {
    setFormResult('');
    setSingleUser({
      ...singleUser,
      [e.target.name]: e.target.value
        .replaceAll(/[^a-z]/ig, '')
        .substring(0, 15)
    });
  };
  const checkboxChangeHandler = (e) => {
    setFormResult('');
    setSingleUser({ ...singleUser, [e.target.name]: e.target.checked });
  };

  const avatarUploadHandler = (e) => {
    setSingleUser({ ...singleUser, avatar: e.target.files[0] });
  };

  const saveChanges = async () => {
    const formData = new FormData();
    Object.keys(singleUser).forEach((key) => {
      formData.append(key, singleUser[key]);
    });
    localStorage.setItem("singleUser", JSON.stringify(singleUser));
    formData.append('keywords', keywords);
    localStorage.setItem("keywords", JSON.stringify(keywords));

    updateWallet(formData)
      .then(() => {
        setFormErrors([]);
        setFormResult('OK');
      })
      .catch((error) => {
        setFormErrors(['username']);
        setFormResult('KO');
      });
  };

  return (
    <div className="wallet-settings-panel">
      <span className="flex justify-end text-sm text-slate-500">* Required fields</span>
      <div className="flex flex-col items-center justify-center gap-[35px]">
        <h3 className="self-start text-2xl font-semibold text-slate-100">Edit account</h3>
        {formResult === 'OK' && (
          <div className="w-full bg-green-600 p-3 text-white">All changes are saved</div>
        )}
        {formResult === 'KO' && (
          <div className="w-full p-3 text-[#eb0000]">Changes are not saved due to errors</div>
        )}

        <div className="grid w-full grid-cols-2 items-center gap-[30px]">
          <div className="flex h-full flex-col flex-wrap">
            <label id={'email-label'} className={labelClass}>{'Email'}</label>
            <p id={'email'} className="text-slate-300">
              {singleUser.email}
            </p>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 items-center gap-[30px]">
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'first_name'} className={labelClass}>
              {'First Name'}
              <span className="text-red-400">*</span>
            </label>
            <input
              value={singleUser.first_name}
              onChange={changeHandler}
              type={'text'}
              id={'first_name'}
              name={'first_name'}
              className={fieldClass}
            />
          </div>
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'last_name'} className={labelClass}>
              {'Last Name'}
              <span className="text-red-400">*</span>
            </label>
            <input
              value={singleUser.last_name}
              onChange={changeHandler}
              type={'text'}
              id={'last_name'}
              name={'last_name'}
              className={fieldClass}
            />
          </div>
        </div>
        <div className="grid w-full grid-cols-2 items-center gap-[30px]">
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'username'} className={labelClass}>
              {'Username'}
              <span className="text-red-400">*</span>
            </label>
            {formErrors.includes('username') && (
              <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Username is already used by an other user</p>
            )}
            <input
              value={singleUser.username}
              onChange={changeHandler}
              type={'text'}
              id={'username'}
              name={'username'}
              className={fieldClass}
            />
          </div>
          <div className="flex h-full flex-col flex-wrap">
            <label htmlFor={'keywords'} className={labelClass}>{'Interest Keywords'}</label>
            <KeywordsInput state={keywords} setState={setKeywords} />
          </div>
        </div>
        <div className="w-full">
          <input
            ref={avatarInputRef}
            accept="image/.png,.jpeg,.jpg"
            type="file"
            id="avatar-input-field"
            hidden
            onChange={avatarUploadHandler}
          />
          <button
            type="button"
            id="avatar-input-button"
            onClick={(e) => {
              e.preventDefault();
              avatarInputRef.current.click();
            }}
            className="btn-action m-0 w-full">
            Upload avatar
          </button>
        </div>
        <div className="contents w-full">
          <div className="checkbox-wrapper-one-cell w-full">
            <div className="checkbox-wrapper">
              <input
                id={'email_opt_in'}
                type={'checkbox'}
                name={'email_opt_in'}
                checked={singleUser.email_opt_in}
                onChange={checkboxChangeHandler}
              />
              <label htmlFor={'email_opt_in'}>
                {
                  'I agree to receive activity emails from this BLAIEXS. I can revoke this conset anytime. (opt-in)'
                }
              </label>
            </div>
            <div className="checkbox-wrapper">
              <input
                id={'commercial_opt_in'}
                type={'checkbox'}
                name={'commercial_opt_in'}
                checked={singleUser.commercial_opt_in}
                onChange={checkboxChangeHandler}
              />
              <label htmlFor={'commercial_opt_in'}>
                {
                  'I agree to receive commercial emails from this BLAIEXS. I can revoke this consent at any time by unsubscribing to any commercial email from this Host. (opt-in)'
                }
              </label>
            </div>
          </div>
        </div>
        <div className="flex gap-[15px]">
          <button type="button" className={actionButtonClass} onClick={saveChanges}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserAccount;
