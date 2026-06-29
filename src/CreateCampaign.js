import React, { useState, useContext, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { ToastContext } from './context/ToastContext';
import DashContent from './components/micro/DashContent';
import { createCampaign, getInitialCampaigns } from './store/campaignSlice';
import useConvertDate from './hooks/useConvertDate';

import { DragNDrop, Dropdown, FileInput, KeywordsInput, DateTimePicker } from './components/micro/FormComponents';
import { ModalContext } from './context/ModalContext';

import { Editor } from '@tinymce/tinymce-react';
import { buildTinymceCampaignInit } from './components/ui/tinymceCampaignConfig';

import CampaignFields from './components/CampaignFields';

import { PageHeader } from './components/PageHeader';
import { getInitialNft } from './store/nftSlice';
import { useCampaignTabCounts } from './hooks/useCampaignTabCounts';
import { ApiAxios } from './api/Api';
import { getQuestionById, listQuestions } from './api/requests/Questions';

const CreateCampaign = () => {
  let navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = useLocation();

  const editorRef = useRef(null);

  const user = useSelector((state) => state.auth?.value?.user);
  const user_id = user?._id;
  const allNfts = useSelector((state) => state.nft.nfts);

  const { handleToast } = useContext(ToastContext);
  const { setContent, handleOpen } = useContext(ModalContext);

  const getEndDate = () => {
    const current_date = new Date();
    current_date.setDate(current_date.getDate() + 3);

    return current_date;
  };

  const [availableNFT, setAvailableNFT] = useState([]),
        [inputFields, setInputFields] = useState({}),
        [errorBaner, setErrorBaner] = useState(''),
        [errorLogo, setErrorLogo] = useState(''),
        [date, setDate] = useState(getEndDate()),
        [parsedDate, setParsedDate] = useState(''),
        [nftId, setNftId] = useState(null),
        [nftSlug, setNftSlug] = useState(''),
        [slugAvailable, setSlugAvailable] = useState(null),
        [keywords, setKeywords] = useState([]),
        [formErrors, setFormErrors] = useState([]),
        [fieldsErrors, setFieldsErrors] = useState([]),
        [fields, setFields] = useState([]),
        [availableFields, setAvailableFields] = useState({}),
        [availableFieldsForDropdown, setAvailableFieldsForDropdown] = useState([
          { _id: 'noId', question: 'First select a category' },
        ]),
        [categoryToAdd, setCategoryToAdd] = useState(null),
        [fieldToAdd, setFieldToAdd] = useState(null),
        [fieldToAddDefaultValue, setFieldToAddDefaultValue] = useState(null),
        [addFieldOpenMenu, setAddFieldOpenMenu] = useState(null),
        [stateDisabled] = useState(false),
        [editorValue,setEditorValue]= useState('');
        

  useEffect(() => {
    dispatch(getInitialNft({}));
    dispatch(getInitialCampaigns({}));

    listQuestions()
      .then((res) => {
        const preselected = [];
        const available = {};

        res.list.forEach((item) => {
          if (item.preSelectedOrder !== undefined) {
            preselected[item.preSelectedOrder] = {
              ...item,
              required: true,
              order: item.preSelectedOrder,
            };
          } else {
            const label = item.categoryLabel;
            if (!available[label]) {
              available[label] = [];
            }
            available[label].push(item);
          }
        });

        setFields(preselected.filter(Boolean));
        setAvailableFields(available);
        handleAddCategory(null);
      })
      .catch((err) => {
        console.log(err);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCategory = (category) => {
    if (category) {
      setCategoryToAdd(category);
      setAvailableFieldsForDropdown(availableFields[category]);
      setFieldToAddDefaultValue(availableFields[category][0]?.question);
      setFieldToAdd(availableFields[category][0]?._id);
    } else {
      setAvailableFieldsForDropdown([{ _id: 'noId', question: 'First Select a category' }]);
      setCategoryToAdd(null);
      setFieldToAdd(null);
    }
  };



  const fieldsChangeHandler = (id, row) => {
    const tempData = fields.map((item) => {
      if (item._id === id) {
        return {
          ...item,
          ...row,
        };
      } else {
        return item;
      }
    });
    setFields(tempData);
  };

  const addField = () => {
    if (categoryToAdd && fieldToAdd) {
      getQuestionById(fieldToAdd)
        .then((res) => {
          let category = availableFields[categoryToAdd].filter((field) => field._id !== res.question._id);
          if (category) {
            availableFields[categoryToAdd] = category;
          } else {
            setAvailableFields(availableFields.filter((fields, categ) => categ !== categoryToAdd));
          }
          setFields((prevState) => [...prevState, res.question]);
          handleAddCategory(null);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const removeField = (id) => {
    const fieldToRemove = fields.find((item) => item._id === id);
    setFields(fields.filter((item) => item._id !== id));

    if (availableFields[fieldToRemove.categoryLabel]) {
      let category = availableFields[fieldToRemove.categoryLabel];
      availableFields[fieldToRemove.categoryLabel] = [...category, fieldToRemove];
    } else {
      availableFields[fieldToRemove.categoryLabel] = [fieldToRemove];
    }
  };



  const inputChangeHandler = (e) => {
    if (e.target.value !== '') {
      setFormErrors(formErrors.filter((name) => name !== e.target.name));
    } else {
      formErrors.push(e.target.name);
      setFormErrors(formErrors);
    }
    if (e.target.name === 'slug') {
      const { value } = e.target;
      const tempValue = value
        .replace('blaiexs.com/auth/register/campaign/', '')
        .replace(/[^A-Z]+/gi, '_')
        .toLowerCase();
      setNftSlug(tempValue);
    }
    setInputFields({
      ...inputFields,
      [e.target.name]: e.target.value,
    });
  };

  const onSubmit = async (type) => {
    if (type === 'finish' && !user?.kyb_passed && !user?.is_superadmin) {
      return handleToast('Your account must be approved to submit a campaign.', 'warning');
    }
    let tempErrors = [];
    const tempFields = [...fields]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item, index) => ({
        id: item._id,
        required: item.categoryLabel === 'forceRequired' || item.required,
        order: item.order ?? index,
      }));

    const fieldsErrors = fields.filter((field) => {
      return (field.type === 'dropdown' && field.options.length === 0) || field.placeholder === '';
    });

    setFieldsErrors(fieldsErrors);

    const tempData = {
      ...inputFields,
      fields: tempFields,
      content: editorRef.current.getContent(),
      user_id: user_id,
      nft_id: nftId,
      slug: nftSlug,
      keywords: keywords,
      status: 'draft',
      ends_at: parsedDate,
    };

    if (!tempData.website)
      tempErrors.push('website');
    if (!tempData.name)
      tempErrors.push('name');
    if ((tempData.slug === 'blaiexs.com/auth/register/campaign/' || tempData.slug === '') && type !== 'save') {
      setSlugAvailable(null);
      tempErrors.push('slug');
    }
    if (!tempData.title && type !== 'save')
      tempErrors.push('title');
    if (tempData.keywords.length === 0 && type !== 'save')
      tempErrors.push('keywords');
    if (!tempData.cover && type !== 'save')
      tempErrors.push('cover');
    if (!tempData.logo && type !== 'save')
      tempErrors.push('logo');
    if (!tempData.content && type !== 'save')
      tempErrors.push('content');
    if ((!tempData.nft_id || tempData.nft_id === '') && type !== 'save' && type !== 'preview')
      tempErrors.push('nft_id');

    if (
      type === 'preview' &&
      !tempErrors.includes('name') &&
      !tempErrors.includes('slug') &&
      !tempErrors.includes('title') &&
      !tempErrors.includes('keywords') &&
      !tempErrors.includes('cover') &&
      !tempErrors.includes('logo') &&
      !tempErrors.includes('content')
    ) {
      const result = await dispatch(createCampaign({ campaign: tempData }));
      if (createCampaign.fulfilled.match(result) && result.payload?.campaign?._id) {
        navigate(`/dashboard/campaigns/edit/${result.payload.campaign._id}`);
        window.open(`${window.location.origin}/auth/register/campaign/${nftSlug}`, '_blank');
      }
      return;
    }
    setFormErrors(tempErrors);
    if (tempErrors.length === 0 && fieldsErrors.length === 0) {
      if (type === 'save') {
        const result = await dispatch(createCampaign({ campaign: tempData }));
        if (createCampaign.fulfilled.match(result)) {
          handleToast(`Succesfully saved ${tempData.title}`, 'success');
          navigate('/dashboard/campaigns', {
            state: {
              currentTab: state.currentTab,
            },
          });
        }
      }
      if (type === 'finish') {
        const tempStatus = {
          ...tempData,
          status: 'adminApproval',
        };
        const result = await dispatch(createCampaign({ campaign: tempStatus }));
        if (createCampaign.fulfilled.match(result)) {
          handleOpen();
          setContent(
            <div className='create-create-compagn-modal'>
              <p>We appreciate your submission.<br/>
                Our team will review your campaign and will quickly notify you by email once it has been approved.</p>
            </div>
          );
          navigate('/dashboard/campaigns', {
            state: {
              currentTab: state.currentTab,
            },
          });
        }
      }
    } else {
      if (tempErrors.length >= 2) {
        const element = document.getElementById('scroll-error-field');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
       if (tempErrors.includes('nft_id')){
          const element = document.getElementById('nft-place');
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }
      }

    }
  };

  const handleCheckSlug = async () => {
    try {
      await ApiAxios.get('/campaigns/slugCheck', {
        params: {
          slug: nftSlug,
        },
      });

      setSlugAvailable(true);
    } catch (err) {
      setSlugAvailable(false);
      setFormErrors([...formErrors, 'slug']);
    }
  };

  const handleDragNDrop = (file, type) => {
    setInputFields({
      ...inputFields,
      [type]: file,
    });
  };

  useEffect(() => {
    const tempNFTS = allNfts.filter((item) => item.status !== 'draft' && !item.campaign);
    setAvailableNFT(tempNFTS);
  }, [allNfts]);

  useEffect(() => {
    if (keywords.length) {
      setFormErrors(formErrors.filter((error) => error !== 'keywords'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keywords]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const tempDate = useConvertDate(date).isoDate;
    setParsedDate(tempDate);
  }, [date]);

  const campaignCounts = useCampaignTabCounts();
  const tabs = {
    draft: {
      title: 'DRAFT CAMPAIGN',
      name: 'Draft Campaign',
      onClick: () => {
        navigate('/dashboard/campaigns', {
          state: {
            currentTab: 'draft',
          },
        });
      },
      count: campaignCounts.draft,
    },
    live: {
      title: 'LIVE CAMPAIGN',
      name: 'Live Campaign',
      onClick: () => {
        navigate('/dashboard/campaigns', {
          state: {
            currentTab: 'live',
          },
        });
      },
      count: campaignCounts.live,
    },
    whitelisted: {
      title: 'WHITELISTED CAMPAIGNS',
      name: 'Whitelist results',
      onClick: () => {
        navigate('/dashboard/campaigns', {
          state: {
            currentTab: 'whitelisted',
          },
        });
      },
      count: campaignCounts.whitelisted,
    },
  };

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <PageHeader
        tabs={tabs}
        title={tabs[state?.currentTab]?.title || 'Create Campaigns'}
        description="Define campaign parameters, audience targeting, and NFT distribution rules before publishing to the launchpad."
      />

      <DashContent>
        <div className="dash-content-panel">
          <div className="dash-content-inner">
            <div className="flex flex-col gap-[30px]">
              <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1" id="scroll-error-field">
                <div className="flex h-full flex-col flex-wrap">
                  <label htmlFor={'name'} className="form-field-label min-h-[30px]">
                    {'Campaign Name'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <input type={'text'} id={'name'} name={'name'} onChange={inputChangeHandler} className="form-input" />
                  {formErrors.includes('name') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign name is mandatory</p>}
                </div>
                <div className="flex h-full flex-col flex-wrap">
                  <label htmlFor={'slug'} className="form-field-label min-h-[30px]">
                    {'Campaign Slug'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <div className="flex">
                    <input
                      type={'text'}
                      id={'slug'}
                      name={'slug'}
                      value={`${nftSlug}`}
                      placeholder={null}
                      onChange={inputChangeHandler}
                      onBlur={() => {
                        if (nftSlug) handleCheckSlug();
                      }}
                      className="form-input"
                    />
                  </div>
                  {formErrors.includes('slug') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign slug is mandatory</p>}
                  {slugAvailable && <p className="flex items-center gap-[5px] text-[#006803]">Campaign slug is available</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                <div className="flex h-full flex-col flex-wrap">
                  <label htmlFor={'title'} className="form-field-label min-h-[30px]">
                    {'Campaign Title'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <input type={'text'} id={'title'} name={'title'} onChange={inputChangeHandler} defaultValue={''} className="form-input" />
                  {formErrors.includes('title') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign title is mandatory</p>}
                  <p className="field-info">This title will show under your banner</p>
                </div>
                <div className="flex h-full flex-col flex-wrap">
                  <label htmlFor={'title'} className="form-field-label min-h-[30px]">
                    {'Project website'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <div className="flex">
                    <input
                      type={'text'}
                      id={'website'}
                      name={'website'}
                      placeholder="www."
                      onChange={inputChangeHandler}
                      defaultValue={''}
                      className="form-input"
                    />
                  </div>
                  {formErrors.includes('website') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign website is mandatory</p>}
                  <p className="field-info">This field should not be a Twitter or Discord web address</p>
                </div>
              </div>
              <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                <div>
                  <label htmlFor={'keywords'} className="form-field-label min-h-[30px]">
                    {'Campaign keywords'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <KeywordsInput state={keywords} setState={setKeywords} />
                  {formErrors.includes('keywords') && (
                    <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign keywords are mandatory</p>
                  )}
                </div>
                <div className="flex h-full flex-col flex-wrap">
                  <label htmlFor={'title'} className="form-field-label min-h-[30px]">
                    {'Campaign End Time'}
                    <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                  </label>
                  <DateTimePicker setDate={setDate} date={date} minDate={getEndDate()} />
                </div>
              </div>
              <div className="grid grid-cols-2 items-start gap-[30px] max-[425px]:grid-cols-1">
                <div className="flex flex-col">


                  <FileInput
                    fieldName={'cover'}
                    required
                    label={'Campaign Banner'}
                    accept={'image/png, image/jpeg'}
                    buttonText={'Add banner ( Jpeg or png )'}
                    onChange={(event) => {
                      const extension = event.currentTarget.files[0].name.split('.').pop();
                      if(extension === "png" || extension === "jpeg" || extension === "jpg"){
                        setErrorBaner('');
                        setInputFields({
                          ...inputFields,
                          [event.target.name]: event.currentTarget.files[0],
                        });
                      }else{
                        setErrorBaner('Uploading this file is not allowed')
                      }
                    }}
                    file={inputFields.cover}
                  />
                  <p className="field-info">
                    This will go at the top of the project page as a header. We recommend 1400x300.
                  </p>
                  <DragNDrop
                    fileTypes={['JPG', 'PNG', 'JPEG']}
                    handleChange={(file) => handleDragNDrop(file, 'cover')}
                    file={inputFields.cover}
                  />
                  {inputFields.cover && (
                    <button
                      type={'button'}
                      className="btn-action"
                      onClick={() => setInputFields({ ...inputFields, cover: null })}
                    >
                      Remove image
                    </button>
                  )}
                  {formErrors.includes('cover') && !inputFields.cover? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign banner is mandatory</p>:''}
                  {errorBaner ? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">{errorBaner}</p> : null}
                </div>


                <div className="flex flex-col">
                  <FileInput
                    required
                    fieldName={'logo'}
                    label={'Campaign Logo'}
                    accept={'image/png, image/jpeg'}
                    buttonText={'Add logo ( Jpeg or png )'}
                    onChange={(event) => {
                      const extension = event.currentTarget.files[0].name.split('.').pop();
                      if(extension === "png" || extension === "jpeg" || extension === "jpg"){
                        setErrorLogo('');
                        setInputFields({
                          ...inputFields,
                          [event.target.name]: event.currentTarget.files[0],
                        });
                      }else{
                        setErrorLogo('Uploading this file is not allowed')
                      }
                    }}
                    file={inputFields.logo}
                  />
                  <p className="field-info">This will be shown as the logo of your campaign. We recommend 500x500</p>
                  <DragNDrop
                    fileTypes={['JPG', 'PNG', 'JPEG']}
                    handleChange={(file) => handleDragNDrop(file, 'logo')}
                    file={inputFields.logo}
                  />
                  {inputFields.logo && (
                    <button
                      type={'button'}
                      className="btn-action"
                      onClick={() => setInputFields({ ...inputFields, logo: null })}
                    >
                      Remove image
                    </button>
                  )}
                  {formErrors.includes('logo') && !inputFields.logo? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign logo is mandatory</p>:''}
                  {errorLogo ? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">{errorLogo}</p> : null}
                </div>
              </div>
              <div className="flex flex-col">
                <h3 className="mb-2.5 text-lg font-semibold text-slate-200">
                  Description<span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                </h3>
                <p className="field-info !pt-0">
                  This is the main text on your public campaign page. Type below — use <strong className="font-medium text-slate-300">Bold</strong> or lists from the toolbar if you want simple formatting.
                </p>
                <div className="campaign-description-editor mt-3">
                <Editor
                  apiKey="nt6aaz1i9ea2zhdq10qljv6u3r44pp32rcl4dqpltzsezord"
                  onInit={(evt, editor) => (editorRef.current = editor)}
                  onEditorChange={(newValue) => {
                    setEditorValue(newValue);
                  }}
                  initialValue=""
                  init={buildTinymceCampaignInit()}
                />
                </div>

                {formErrors.includes('content') && !editorValue? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign description is mandatory</p>:''}
              </div>
              <div className="flex flex-col" id="nft-place">
                <Dropdown
                  label={'Select your NFT'}
                  required
                  options={availableNFT}
                  value={nftId}
                  setOption={setNftId}
                  property={'name'}
                />
                {formErrors.includes('nft_id') && !nftId? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">NFT is mandatory</p>:''}
              </div>
            </div>
            <div className="flex flex-col gap-[30px]">
              <h3 className="mb-[-19px] mt-4 text-lg font-semibold text-slate-200">Datas you want to collect</h3>
              <p className="field-info !pt-0">
                These are questions for consumers on your campaign registration page — not fields for you to fill in
                here. Drag to reorder, toggle required, remove optional ones, or add more below.
              </p>
              <div className="inputs-two-cells-datas grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                <CampaignFields
                  fields={fields}
                  fieldsChangeHandler={fieldsChangeHandler}
                  removeField={removeField}
                  fieldsErrors={fieldsErrors}
                  setField={setFields}
                />
              </div>

              <div className="add-new-datas mt-[0.3rem]">
                <h3 className="text-lg font-semibold text-slate-200">Add new Datas</h3>
                {Object.keys(availableFields).length > 0 && (
                  <>
                    <div className="add-new-options mr-auto flex gap-[15px]">
                      <div className="flex">
                        <div className="mt-[5px] flex h-full flex-col flex-wrap">
                          <Dropdown
                            label={false}
                            name={'category_to_add'}
                            options={Object.keys(availableFields)}
                            value={categoryToAdd}
                            defaultValue={'Category'}
                            setOption={handleAddCategory}
                            property={null}
                            menuId="add-field-category"
                            activeMenuId={addFieldOpenMenu}
                            setActiveMenuId={setAddFieldOpenMenu}
                          />
                        </div>
                        <div className="select-two mt-[5px] flex h-full flex-col flex-wrap">
                          <Dropdown
                            label={false}
                            name={'field_to_add'}
                            options={availableFieldsForDropdown}
                            value={fieldToAdd}
                            defaultValue={
                              availableFieldsForDropdown[0]?._id === 'noId'
                                ? 'First Select a Category'
                                : fieldToAddDefaultValue
                            }
                            setOption={setFieldToAdd}
                            property={'question'}
                            menuId="add-field-question"
                            activeMenuId={addFieldOpenMenu}
                            setActiveMenuId={setAddFieldOpenMenu}
                          />
                        </div>

                      </div>
                    </div>
                    <button onClick={addField} className="btn-secondary-muted mt-2.5">
                      Add selected field
                    </button>
                  </>
                )}
              </div>
              <div className="mt-[30px] flex justify-center gap-4">
                <button
                  onClick={() => {
                    onSubmit('preview');
                  }}
                  className="btn-ghost h-12 px-8 text-base"
                >
                  <span>Click here to preview your campaign</span>
                </button>
              </div>
              <div className="mt-[30px] flex justify-center gap-4">
                <button onClick={() => onSubmit('save')} className="flex h-[49px] items-center justify-center rounded-[10px] border border-primary-theme bg-primary-theme px-[38px] font-poppins text-base font-medium text-white transition-all hover:border-[#474747] hover:bg-[#474747]">
                  {'Save draft'}
                </button>
                <button
                  disabled={stateDisabled}
                  onClick={() => onSubmit('finish')}
                  className={`flex h-[49px] items-center justify-center rounded-[10px] border border-action bg-action px-[38px] font-poppins text-base font-medium text-white transition-all hover:border-[#474747] hover:bg-[#474747] disabled:opacity-50${user.kyb_passed === false ? ' opacity-50' : ''}`}
                  type="submit"
                >
                  {'Submit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </DashContent>
    </main>
  );
};

export default CreateCampaign;
