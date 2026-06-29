import { useContext, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { loginAuthUser, validateUserByEmail } from '../../../../api';
import { ModalContext } from '../../../../context/ModalContext';
import { login } from '../../../../store/authSlice';
import { getQuestionById } from '../../../../api/requests/Questions';
import { IntlTelInputByIp } from '../../../../components/IntlTelInputByIp';
import {
  authInput,
  authActionBtn,
  termsCheckbox,
  termsCheckboxLabel,
  alertError,
} from '../../../../components/ui';

const fieldLabelClass = 'mb-2 block text-sm font-medium text-slate-300';

export const RegisterWithCampaignForm = ({ campaign, onSubmit }) => {
  const dispatch = useDispatch();
  const { setContent, handleOpen, handleClose } = useContext(ModalContext);

  const [registerData, setRegisterData] = useState({});
  const [formError, setFormError] = useState({});
  const [fields, setFields] = useState([]);
  const [connectedUser] = useState({});
  const [phoneBackup, setPhoneBackup] = useState('');
  const [errorPhoneNumber,setErrorPhoneNumber] = useState('');
  const [checkCertify,setCheckCertify] = useState(false);
  const [errorCheck,setErrorCheck] = useState('');
  const [openSelectId, setOpenSelectId] = useState(null);

  useEffect(() => {
    if (!campaign?.fields?.length) {
      setFields([]);
      return undefined;
    }

    let cancelled = false;

    Promise.all(
      campaign.fields.map((item, index) =>
        getQuestionById(item.id).then((res) => ({
          ...res.question,
          required: item.required,
          order: typeof item.order === 'number' ? item.order : index,
        }))
      )
    )
      .then((loaded) => {
        if (!cancelled) {
          setFields(loaded.sort((a, b) => a.order - b.order));
        }
      })
      .catch((err) => {
        console.log(err);
      });

    return () => {
      cancelled = true;
    };
    // Fields are loaded when the campaign id changes; order comes from saved/enriched field metadata.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign?._id]);

  const getFormName = (field) => (field.formName ? field.formName : field._id);

  const validateData = async (name, value, type) => {
    if (campaign?.preview) {
      return;
    }

    if (type === 'email') {
      var regex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

      if (!regex.test(value)) {
        setFormError({ ...formError, [name]: 'Please enter a valid email' });
      } else {
        setFormError({ ...formError, [name]: null });
      }
    }

    const campaignField = fields.find((field) => getFormName(field) === name);
    if (!value && campaignField && campaignField.required) {
      setFormError({ ...formError, [name]: 'This field is required' });
    } else {
      switch (type) {
        case 'number':
          if (value > campaignField.lengthLimit)
            setFormError({ ...formError, [name]: 'Maximum allowed is ' + campaignField.lengthLimit });
          else setFormError({ ...formError, [name]: null });
          break;

        case 'text':
        default:
          if (value.length > campaignField.lengthLimit)
            setFormError({
              ...formError,
              [name]: 'Maximum length for this field is ' + campaignField.lengthLimit + ' characters',
            });
          else setFormError({ ...formError, [name]: null });
          break;
      }
    }
  };

  const handleChange = (e, additionalFields = false) => {
    const { name, value, type } = e.target;
    const regex = /^[0-9\b]+$/;
    if (type === 'phone' && value && !regex.test(value)) {
      setFormError({ ...formError, [name]: 'Please enter a valid phone number' });
      setRegisterData({ ...registerData, [name]: phoneBackup });
      return;
    } else {
      setPhoneBackup(value);
      setErrorPhoneNumber('');
      setFormError({ ...formError, [name]: '' });
      if (additionalFields) {
        setRegisterData({ ...registerData, fields: { ...registerData.fields, [name]: value } });
        return;
      }
      validateData(name, value, type);
      setRegisterData({ ...registerData, [name]: value });
    }
  };

  const requiresPhone = fields.some(
    (field) => field.type === 'phone' || getFormName(field) === 'phone_number'
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (campaign?.preview) {
      return;
    }

    const payload = { ...registerData };
    for (const [property, value] of Object.entries(connectedUser)) {
      payload[property] = value;
    }

    const nextErrors = {};
    if (!payload.email) nextErrors.email = 'This field is required';
    if (!payload.first_name) nextErrors.first_name = 'This field is required';
    if (!payload.last_name) nextErrors.last_name = 'This field is required';
    if (!payload.password) nextErrors.password = 'This field is required';
    if (!payload.username) nextErrors.username = 'This field is required';

    let phoneError = '';
    if (requiresPhone && !payload.phone_number) {
      phoneError = 'Phone number is required';
    }

    let certifyError = '';
    if (!checkCertify) {
      certifyError = 'Please accept the terms to continue';
    }

    const hasFieldErrors = Object.keys(nextErrors).length > 0;
    if (hasFieldErrors || phoneError || certifyError) {
      setFormError(nextErrors);
      setErrorPhoneNumber(phoneError);
      setErrorCheck(certifyError);
      return;
    }

    setFormError({});
    setErrorPhoneNumber('');
    setErrorCheck('');
    onSubmit(payload);
  };

  const handleLoginAndAssign = async (e) => {
    e.preventDefault();

    loginAuthUser({
      email: e.target.email.value,
      password: e.target.password.value,
    })
      .then(({ user }) => {
        handleClose();

        dispatch(login({ user }));

        for (let [property, value] of Object.entries(user)) {
          if (property === '_id') {
            connectedUser['_id'] = value;
          } else {
            const elem = document.querySelector('[name=' + property + ']');

            if (elem) {
              elem.value = property === 'password' ? 'XXXXXXXXXXXXXXXXX' : value;
              elem.readOnly = true;

              connectedUser[property] = value;
            }
          }
        }
      })
      .catch((e) => {
        handleLoginModal(e.message);

        console.error(e);
      });
  };

  const handleLoginModal = (error) => {
    setContent(
      <form onSubmit={handleLoginAndAssign} className="space-y-5 p-2">
        {error && <div className={alertError}>{error}</div>}
        <div>
          <label htmlFor="email" className={fieldLabelClass}>
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className={`${authInput} w-full`}
            value={registerData.email}
            readOnly
          />
        </div>
        <div>
          <label htmlFor="password" className={fieldLabelClass}>
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className={`${authInput} w-full`}
            autoFocus
          />
        </div>
        <button className="btn-outline-white w-full" type="submit">
          Login
        </button>
      </form>
    );
    registerData.email = '';
    document.querySelector('[name="email"]').value = '';
  };

  const showFormBlockedHint =
    errorCheck || errorPhoneNumber || Object.values(formError).some((msg) => Boolean(msg));

  return (
    <form onSubmit={handleSubmit}>
      {showFormBlockedHint && (
        <div className={`${alertError} mb-6`} role="alert">
          Please fix the highlighted fields below, then try again.
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        {fields.sort((a, b) => a.order - b.order).map((field, iField) => {
          switch (field.type) {
            case 'phone':
              return (
                <div className="md:col-span-1" key={field._id + iField}>
                  <label htmlFor={field._id} className={fieldLabelClass}>
                    {field.question} {field.required && <span className="text-red-400">*</span>}
                  </label>

                  <IntlTelInputByIp
                    style={{ paddingRight: 0 }}
                    onPhoneNumberChange={(isValid, number) =>
                      handleChange(
                        {
                          target: {
                            name: getFormName(field),
                            value: number,
                            type: 'phone',
                          },
                        },
                        field.categoryLabel !== 'forceRequired'
                      )
                    }
                    formatOnInit
                    placeholder=''
                    required
                    pattern="^-?[0-9]\d*\.?\d*$"
                    value={registerData.phone_number !== '' ? registerData.phone_number : ''}
                  />
                  {errorPhoneNumber !== "" ? <div className="mt-1 text-sm text-[#eb0000]">{errorPhoneNumber}</div>:''}
                </div>
              );
            case 'select': {
              const selectName = getFormName(field);
              const additionalFields = field.categoryLabel !== 'forceRequired';
              const selectedValue = additionalFields
                ? registerData.fields?.[selectName]
                : registerData[selectName];
              return (
                <div className="relative md:col-span-1" key={field._id + iField}>
                  <button
                    type="button"
                    className="mb-2 flex w-full flex-col items-start gap-2 text-left"
                    onClick={() => setOpenSelectId(openSelectId === field._id ? null : field._id)}
                  >
                    <span className={fieldLabelClass}>
                      {field.question} {field.required && <span className="text-red-400">*</span>}
                    </span>
                    <span className="form-select relative flex w-full items-center px-4 py-3 text-sm text-slate-200 after:absolute after:right-4 after:top-[42%] after:h-2 after:w-2 after:rotate-45 after:border-b-2 after:border-r-2 after:border-slate-500">
                      {selectedValue || 'Please select an answer'}
                    </span>
                  </button>
                  {openSelectId === field._id && (
                    <ul className="absolute top-[calc(100%-4px)] z-[999] max-h-[280px] w-full overflow-y-auto rounded-xl border border-slate-600 bg-slate-900 py-2 shadow-card">
                      {field.choices.map((option) => (
                        <li
                          key={field._id + '_' + option}
                          role="option"
                          aria-selected={selectedValue === option}
                          className="cursor-pointer px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800"
                          onClick={() => {
                            handleChange(
                              {
                                target: {
                                  name: selectName,
                                  value: option,
                                  type: 'text',
                                },
                              },
                              additionalFields
                            );
                            setOpenSelectId(null);
                          }}
                        >
                          {option}
                        </li>
                      ))}
                    </ul>
                  )}
                  {/*
                  <label htmlFor={field._id}>
                    {field.question} {field.required && '*'}
                  </label>
                  <select
                    id={field._id}
                    name={getFormName(field)}
                    className="h-11 w-full rounded-[10px] border-none bg-white px-4 font-arial text-xl text-button-text"
                    required={field.required}
                    onChange={(e) => handleChange(e, field.categoryLabel !== 'forceRequired')}
                    onBlur={(e) => validateData(e.target.name, e.target.value, e.target.type)}
                    multiple={field.lengthLimit > 1}
                    placeholder={'Please select a value'}
                    defaultValue={''}
                  >
                    <option value="" disabled>
                      Please select an answer
                    </option>

                    {field.choices.map((option) => (
                      <option value={option} key={field._id + '_' + option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  */}
                </div>
              );
            }
            default:
              return (
                <div className="md:col-span-1" key={field._id + iField}>
                  <label htmlFor={field._id} className={fieldLabelClass}>
                    {field.question} {field.required && <span className="text-red-400">*</span>}
                  </label>
                  <input
                    min={field.question === "How many children do you have ?" ? 0 : null}
                    id={field._id}
                    name={getFormName(field)}
                    type={field.type}
                    className={`${authInput} w-full`}
                    // required={field.required}
                    onChange={(e) => handleChange(e, field.categoryLabel !== 'forceRequired')}
                    onBlur={async (e) => {
                      if (campaign?.preview) {
                        return;
                      }

                      const { name, value, type } = e.target;
                      validateData(name, value, type);

                      if (name !== 'email') {
                        return;
                      }

                      const trimmed = value.trim();
                      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
                      if (!trimmed || !emailRegex.test(trimmed)) {
                        return;
                      }

                      try {
                        const { lead, inCampaign } = await validateUserByEmail(
                          trimmed,
                          campaign._id
                        );

                        if (lead && !inCampaign) {
                          handleOpen();
                          handleLoginModal();
                        } else if (lead && inCampaign) {
                          setFormError((prev) => ({
                            ...prev,
                            email: 'This email is already registered for this campaign',
                          }));
                        }
                      } catch (err) {
                        console.warn('Could not verify email for campaign', err);
                      }
                    }}
                  />

                  {formError && formError[getFormName(field)] && 
                     formError[getFormName(field)] !== "" ? <div className="mt-1 text-sm text-[#eb0000]">{formError[getFormName(field)]}</div> : ''
                  }
                </div>
              );
          }
        })}
      </div>

      <div className="mt-8 border-t border-slate-700/80 pt-6">
        <label htmlFor="accept" className={termsCheckboxLabel}>
          <input
            data-required="true"
            type="checkbox"
            id="accept"
            name="accept"
            className={termsCheckbox}
            checked={checkCertify}
            onChange={() => setCheckCertify(!checkCertify)}
          />
          <span>
            I certify that I am 18 years of age or older, I agree to the{' '}
            <a href="https://blaiexs.io/terms" target="_blank" className="text-cyan hover:underline" rel="noreferrer">
              Terms
            </a>
            , and I have read the{' '}
            <a href="https://blaiexs.io/privacy" target="_blank" className="text-cyan hover:underline" rel="noreferrer">
              Privacy Policy
            </a>
            .
          </span>
        </label>
        {errorCheck !== '' && <div className="mt-2 text-sm text-red-400">{errorCheck}</div>}
      </div>
      <button type="submit" className={`${authActionBtn} mt-6`} disabled={Boolean(campaign?.preview)}>
        I want my NFT!
      </button>
    </form>
  );
};
