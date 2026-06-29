import React, { useState, useEffect, useRef, useContext } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateCampaign, getInitialCampaigns } from './store/campaignSlice';

import { useNavigate, useParams } from 'react-router-dom';

import { Editor } from '@tinymce/tinymce-react';
import { buildTinymceCampaignInit } from './components/ui/tinymceCampaignConfig';

// Components
import DashContent from './components/micro/DashContent';
import { FileInput, DragNDrop, KeywordsInput, DateTimePicker, Dropdown } from './components/micro/FormComponents';

import CampaignFields from './components/CampaignFields';

import { ModalContext } from './context/ModalContext';
import { PageHeader } from './components/PageHeader';
import { getInitialNft } from './store/nftSlice';
import { useCampaignTabCounts } from './hooks/useCampaignTabCounts';
import { ApiAxios } from './api/Api';
import { getKeywordById } from './api';
import { getQuestionById, listQuestions } from './api/requests/Questions';

const EditCampaign = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const editorRef = useRef(null);

  const allNfts = useSelector((state) => state.nft.nfts);
  const user = useSelector((state) => state.auth?.value?.user);

  const { id } = useParams(),
        [changedData, setChangedData] = useState(null),
        [errorBaner, setErrorBaner] = useState(''),
        [errorLogo, setErrorLogo] = useState(''),
        [campaignData, setCampaignData] = useState(null),
        [availableNFT, setAvailableNFT] = useState([]),
        [formErrors, setFormErrors] = useState([]),
        [nftId, setNftId] = useState('');
  const [nftSlug, setNftSlug] = useState('');
  const [slugAvailable, setSlugAvailable] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [date, setDate] = useState(new Date());
  const [cover, setCover] = useState(null);
  const [logo, setLogo] = useState(null);

  const [fieldsErrors, setFieldsErrors] = useState([]);
  const [fields, setFields] = useState([]);
  const [availableFields, setAvailableFields] = useState([]);
  const [availableFieldsForDropdown, setAvailableFieldsForDropdown] = useState([
    { _id: 'noId', question: 'First select a category' },
  ]);
  const [categoryToAdd, setCategoryToAdd] = useState(null);
  const [fieldToAdd, setFieldToAdd] = useState(null);
  const [fieldToAddDefaultValue, setFieldToAddDefaultValue] = useState(null);
  const [addFieldOpenMenu, setAddFieldOpenMenu] = useState(null);

  const { setContent, handleOpen } = useContext(ModalContext);

  useEffect(() => {
    dispatch(getInitialNft({}));
    dispatch(getInitialCampaigns({}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCategory = (category) => {
    if (category) {
      setCategoryToAdd(category);
      const categoryFields = availableFields[category] || [];
      setAvailableFieldsForDropdown(categoryFields);
      setFieldToAddDefaultValue(categoryFields[0]?.question);
    } else {
      setAvailableFieldsForDropdown([{ _id: 'noId', question: 'First select a category' }]);
      setCategoryToAdd(null);
      setFieldToAdd(null);
    }
  };



  const getImageFields = async (url, type) => {
    try {
      const currentCover = await fetch(url);
      const blob = await currentCover.blob();
      if (type === 'cover') setCover(blob);
      if (type === 'logo') setLogo(blob);
    } catch (e) {
      console.log(e);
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
    if (e.target.name === 'slug') {
      const { value } = e.target;
      const tempValue = value.replace(/[^A-Z]+/gi, '-').toLowerCase();
      setNftSlug(tempValue);
      setChangedData({
        ...changedData,
        slug: tempValue,
      });
    }
    setCampaignData({
      ...campaignData,
      [e.target.name]: e.target.value,
    });
    setChangedData({
      ...changedData,
      [e.target.name]: e.target.value,
    });
  };

  const onSubmit = (type) => {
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

    let tempData = {
      ...changedData,
      _id: campaignData._id,
      user_id: campaignData.user_id,
      content: editorRef.current.getContent(),
      keywords: keywords,
      fields: tempFields,
      status: 'draft',
      removeCover: false,
      removeLogo: false,
      nft_id: nftId,
    };

    if (logo instanceof File || logo instanceof Blob) {
      tempData.logo = logo;
    }

    if (cover instanceof File || cover instanceof Blob) {
      tempData.cover = cover;
    }

    if (changedData?.removeLogo) {
      tempData.removeLogo = true;
    }

    if (changedData?.removeCover) {
      tempData.removeCover = true;
    }

    if (!campaignData.name) {
      tempErrors.push('name');
    }
    if (tempData.slug === '') {
      tempErrors.push('slug');
    }
    if (!campaignData.title && !changedData.title && type !== 'save') {
      tempErrors.push('title');
    }
    if (tempData.keywords.length === 0 && type !== 'save') {
      tempErrors.push('keywords');
    }
    if (!campaignData.cover && !changedData.cover && type !== 'save') {
      tempErrors.push('cover');
    }
    if (!campaignData.logo && !changedData.logo && type !== 'save') {
      tempErrors.push('logo');
    }
    if (!campaignData.content && !changedData.content && type !== 'save') {
      tempErrors.push('content');
    }
    if ((!tempData.nft_id || tempData.nft_id === '') && type !== 'save') {
      tempErrors.push('nft_id');
    }

    if (type === 'preview'&&!tempErrors.includes('name')&&!tempErrors.includes('slug')&&!tempErrors.includes('title')&&!tempErrors.includes('keywords')&&!tempErrors.includes('cover')&&!tempErrors.includes('logo')&&!tempErrors.includes('content')) {
      console.log('update', tempData);
      dispatch(updateCampaign({ campaign: tempData, type: 'draft' }));
      window.open(`${window.location.origin}/auth/register/campaign/${nftSlug}`, '_blank');
    }

    setFormErrors(tempErrors);
    if (tempErrors.length === 0 && fieldsErrors.length === 0) {
      if (type === 'save') {
        dispatch(updateCampaign({ campaign: tempData, type: 'draft' }));
        navigate('/dashboard/campaigns', {
          state: {
            currentTab: 'draft',
          },
        });
      }
      if (type === 'validate' && (user.kyb_passed || user.is_superadmin)) {
        dispatch(updateCampaign({ campaign: tempData, type: 'adminApproval' }));
        navigate('/dashboard/campaigns', {
          state: {
            currentTab: 'draft',
          },
        });

        handleOpen();
        setContent(
          <div className='create-create-compagn-modal'>
            <p>We appreciate your submission.<br/>
              Our team will review your campaign and will quickly notify you by email once it has been approved.</p>
          </div>
        );
      }
    } else {
      if (tempErrors.length >= 2) {
        const element = document.getElementById('scroll-error-field');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {

        if (tempErrors.includes('nft_id')) {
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
    setCampaignData({
      ...campaignData,
      [type]: file,
    });
    setChangedData({
      ...changedData,
      [type]: file,
    });
  };

  useEffect(() => {
    const loadCampaign = async () => {
      try {
          const { data } = await ApiAxios.get(`/campaigns/${id}`);
          const tempCampaign = data.campaign || data;
          setCampaignData(tempCampaign);
          if (tempCampaign.ends_at) setDate(new Date(tempCampaign.ends_at));
          if (tempCampaign.keyword_ids && tempCampaign.keyword_ids.length > 0) {
            for (let keyId of tempCampaign.keyword_ids) {
              getKeywordById(keyId)
                .then((res) => {
                  setKeywords((prevState) => [...prevState, res.keyword.word]);
                })
                .catch((err) => {
                  console.log(err);
                });
            }
          }
          if (tempCampaign && tempCampaign.fields !== null) {
            listQuestions()
              .then((res) => {
                const fieldIds = tempCampaign.fields.map((item) => item.id);

                Promise.all(
                  tempCampaign.fields.map((item, index) =>
                    getQuestionById(item.id).then((quest) => ({
                      ...quest.question,
                      required: item.required,
                      order: typeof item.order === 'number' ? item.order : index,
                    }))
                  )
                )
                  .then((loadedFields) => {
                    setFields(loadedFields.sort((a, b) => a.order - b.order));
                  })
                  .catch((err) => {
                    console.log(err);
                  });

                res.list.forEach((item) => {
                  if (!fieldIds.includes(item._id)) {
                    if (availableFields[item.categoryLabel]) {
                      let category = availableFields[item.categoryLabel];
                      availableFields[item.categoryLabel] = [...category, item];
                    } else {
                      availableFields[item.categoryLabel] = [item];
                    }
                  }
                });
                handleAddCategory(null);
              })
              .catch((err) => {
                console.log(err);
              });
          }
          if (tempCampaign.slug) setNftSlug(tempCampaign.slug);
          if (tempCampaign.cover !== '') {
            await getImageFields(`${process.env.REACT_APP_API}/uploads/${tempCampaign.cover}`, 'cover');
          }
          if (tempCampaign.logo !== '') {
            await getImageFields(`${process.env.REACT_APP_API}/uploads/${tempCampaign.logo}`, 'logo');
          }
          if (tempCampaign.nft_id !== '') {
            setNftId(tempCampaign.nft_id);
          }
        } catch (err) {
          console.log(err);
          navigate('/dashboard/campaigns');
        }
    };

    if (user && id) {
      loadCampaign();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id]);

  useEffect(() => {
    if (campaignData && campaignData._id) {
      const tempNFTS = allNfts.filter(
        (item) => (item.status !== 'draft' && !item.campaign) || item.campaign_id === campaignData._id
      );
      setAvailableNFT(tempNFTS);
    }
  }, [allNfts, campaignData]);

  const datePickerHandler = (date) => {
    setDate(date);
    setChangedData({
      ...changedData,
      date,
    });
  };

  const nftIdHandler = (id) => {
    console.log('id ::', id);
    setNftId(id);
    setChangedData({
      ...changedData,
      nft_id: id,
    });
  };

  const campaignCounts = useCampaignTabCounts();
  const tabs = {
    edit: {
      name: 'Edit Campaign',
      hidden: true,
    },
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
      <PageHeader tabs={tabs} currentTab={'edit'} title={campaignData?.name} description={campaignData?.description} />

      <DashContent>
        {campaignData && (
          <div className="dash-content-panel">
            <div className="dash-content-inner">
              <div className="flex flex-col gap-[30px]">
                <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1" id="scroll-error-field">
                  <div className="flex h-full flex-col flex-wrap">
                    <label htmlFor={'name'} className="form-field-label min-h-[30px]">
                      {'Campaign Name'}
                      <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                    </label>
                    <input
                      value={campaignData.name && campaignData.name}
                      type={'text'}
                      id={'name'}
                      name={'name'}
                      onChange={inputChangeHandler}
                      className="form-input"
                    />
                    {formErrors.includes('name') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign name is mandatory</p>}
                  </div>
                  <div className="flex h-full flex-col flex-wrap">
                    <label htmlFor={'slug'} className="form-field-label min-h-[30px]">
                      {'Campaign Slug'}
                      <span className="ml-[5px] text-sm text-[#eb0000]">*</span>
                    </label>
                    <input
                      type={'text'}
                      id={'slug'}
                      name={'slug'}
                      value={`${nftSlug}`}
                      onChange={inputChangeHandler}
                      onBlur={() => handleCheckSlug()}
                      className="form-input"
                    />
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
                    <input
                      value={campaignData.title && campaignData.title}
                      type={'text'}
                      id={'title'}
                      name={'title'}
                      onChange={inputChangeHandler}
                      className="form-input"
                    />
                    {formErrors.includes('title') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign title is mandatory</p>}
                    <p className="pl-0 pt-[15px] font-arial text-sm font-normal text-button-text">This title will show under your banner</p>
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
                        onChange={inputChangeHandler}
                        value={campaignData.website && campaignData.website}
                        className="form-input"
                      />
                    </div>
                    {formErrors.includes('website') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign website is mandatory</p>}
                    <p className="pl-0 pt-[15px] font-arial text-sm font-normal text-button-text">This field should not be a Twitter or Discord web address</p>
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
                    <DateTimePicker setDate={datePickerHandler} date={date} minDate={new Date()} />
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
                          setCover(event.currentTarget.files[0]);
                          setChangedData({
                            ...changedData,
                            cover: event.currentTarget.files[0],
                          });
                        }else{
                          setErrorBaner('Uploading this file is not allowed')
                        }
                      }}
                      file={changedData ? changedData.cover : null}
                      edit={campaignData.cover}
                    />
                    <p className="pl-0 pt-[15px] font-arial text-sm font-normal text-button-text">
                      This will go at the top of the project page as a header. We recommend 1400x300.
                    </p>
                    <DragNDrop
                      fileTypes={['JPG', 'PNG', 'JPEG']}
                      handleChange={(file) => handleDragNDrop(file, 'logo')}
                      file={cover}
                    />
                    {cover && (
                      <button type={'button'} className="btn-action" onClick={() => setCover(null)}>
                        Remove image
                      </button>
                    )}
                    {formErrors.includes('cover') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign banner is mandatory</p>}
                    {errorBaner ? <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">{errorBaner}</p> : null}
                  </div>
                  <div className="flex flex-col">
                    <FileInput
                      fieldName={'logo'}
                      required
                      label={'Campaign Logo'}
                      accept={'image/png, image/jpeg'}
                      buttonText={'Add logo ( Jpeg or png )'}
                      onChange={(event) => {
                        const extension = event.currentTarget.files[0].name.split('.').pop();
                        if(extension === "png" || extension === "jpeg" || extension === "jpg"){
                          setErrorLogo('');
                          setLogo(event.currentTarget.files[0]);
                          setChangedData({
                            ...changedData,
                            logo: event.currentTarget.files[0],
                          });
                        }else{
                          setErrorLogo('Uploading this file is not allowed')
                        }
                      }}
                      file={changedData ? changedData.logo : null}
                      edit={campaignData.logo}
                    />
                    <p className="pl-0 pt-[15px] font-arial text-sm font-normal text-button-text">This will be shown as the logo of your campaign. We recommend 500x500</p>
                    <DragNDrop
                      fileTypes={['JPG', 'PNG', 'JPEG']}
                      handleChange={(file) => handleDragNDrop(file, 'logo')}
                      file={logo}
                    />
                    {logo && (
                      <button type={'button'} className="btn-action" onClick={() => setLogo(null)}>
                        Remove image
                      </button>
                    )}
                    {formErrors.includes('logo') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign logo is mandatory</p>}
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
                    initialValue={campaignData.content}
                    init={buildTinymceCampaignInit()}
                  />
                  </div>

                  {formErrors.includes('content') && (
                    <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">Campaign description is mandatory</p>
                  )}
                </div>
                <div className="flex flex-col" id="nft-place">
                  <Dropdown
                    label={'Select your NFT'}
                    options={availableNFT}
                    value={nftId}
                    setOption={nftIdHandler}
                    property={'name'}
                  />
                  {formErrors.includes('nft_id') && <p className="mt-[5px] flex items-center gap-[5px] p-0 text-xs text-[#eb0000]">NFT is mandatory</p>}
                </div>
              </div>
              <div className="flex flex-col gap-[30px]">


                <h3 className="mb-[-19px] mt-4 font-arial text-xl font-normal text-button-text">Datas you want to collect</h3>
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
                  <h3 className="font-arial text-xl font-normal text-button-text">Add new Datas</h3>
                  {Object.keys(availableFields).length > 0 && (
                    <>
                      <div className="add-new-options mx-auto flex gap-[15px]">
                        <div className="flex">
                          <div className="mt-[5px] flex h-full flex-col flex-wrap">
                            <Dropdown
                              label={false}
                              name={'category_to_add'}
                              options={Object.keys(availableFields)}
                              value={categoryToAdd}
                              setOption={handleAddCategory}
                              defaultValue={'Category'}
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
                    type="button"
                    onClick={() => {
                      onSubmit('preview');
                    }}
                    className="inline-flex h-[58px] items-center justify-center rounded-[10px] border-2 border-button-text bg-transparent px-[30px] font-arial text-lg font-bold text-button-text transition-all hover:bg-button-text hover:text-white"
                  >
                    <span>Click here to preview your campaign</span>
                  </button>
                </div>
                <div className="mt-[30px] flex justify-center gap-4">
                  <button onClick={() => onSubmit('save')} className="flex h-[49px] items-center justify-center rounded-[10px] border border-primary-theme bg-primary-theme px-[38px] font-poppins text-base font-medium text-white transition-all hover:border-[#474747] hover:bg-[#474747]">
                    {'Save'}
                  </button>
                  <button
                    disabled={!user.kyb_passed && !user.is_superadmin}
                    onClick={() => onSubmit('validate')}
                    className="flex h-[49px] items-center justify-center rounded-[10px] border border-action bg-action px-[38px] font-poppins text-base font-medium text-white transition-all hover:border-[#474747] hover:bg-[#474747] disabled:opacity-50"
                    type="submit"
                  >
                    {'Submit'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </DashContent>
    </main>
  );
};

export default EditCampaign;
