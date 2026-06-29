import React, { useState, useEffect, useContext } from 'react';
import { Formik, Form } from 'formik';

import { useSelector, useDispatch } from 'react-redux';

import { useNavigate, useParams } from 'react-router-dom';

// Components
import DashContent from './components/micro/DashContent';
import { TextField, Input, FileInput, Checkbox } from './components/micro/FormComponents';
import { editNFTSchema } from './schema/createNft';

import { updateNFT } from './store/nftSlice';
import { ToastContext } from './context/ToastContext';
import { PageHeader } from './components/PageHeader';
import { useNftTabCounts } from './hooks/useNftTabCounts';
import UpdateNFTConfirmation from './components/NFT/CreateConfirmation';

const UpdateNft = () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const nfts = useSelector((state) => state.nft.nfts);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleToast } = useContext(ToastContext);

  const { id } = useParams();

  const [nftData, setNftData] = useState(null);
  const [dataEdit,setDataEdit] = useState(null);
  const [nftImage, setNftImage] = useState(null);
  const [updateNFTPayment,setUpdateNFTPayment] = useState(false);
  const [currentTabNFTUpdate] = useState('confirmation');

  const handleUpdate = async (data) => {
    const tempNft = { ...nftData, ...data, image: nftImage, status: 'draft' };
    dispatch(updateNFT(tempNft)).then((response) => {
      if (updateNFTPayment === true){
        handleToast(`Update of ${tempNft.name} is successful`, 'success');
        navigate('/dashboard/nfts');
      }else{
        setDataEdit({...nftData, ...data});
        setUpdateNFTPayment(true);
      }
    });
  };

  const nftCounts = useNftTabCounts();

  useEffect(() => {
    setNftData(nfts.find((item) => item._id === id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (nftData && nftData.image) {
      // Check if image is already a data URL (base64)
      if (typeof nftData.image === 'string' && nftData.image.startsWith('data:')) {
        // For base64 data URLs, don't try to fetch - just use it directly
        setNftImage(nftData.image);
      } else {
        // For regular image URLs, fetch the blob
        fetch(`${process.env.REACT_APP_API}/uploads/${nftData.image}`)
          .then((res) => res.blob())
          .then((blob) => {
            setNftImage(blob);
          })
          .catch((e) => {
            console.log(e);
          });
      }
    }
  }, [nftData]);

  const tabs = {
    edit: {
      name: 'Edit NFT',
      hidden: true,
    },
    draft: {
      name: 'Draft NFTS',
      count: nftCounts.draft,
      onClick: () =>
        navigate('/dashboard/nfts', {
          state: {
            currentTab: 'draft',
          },
        }),
    },
    live: {
      name: 'Live NFTS',
      count: nftCounts.live,
      onClick: () =>
        navigate('/dashboard/nfts', {
          state: {
            currentTab: 'live',
          },
        }),
    },
  };

  const tabsPayment = {
    confirmation: {
      title: 'NFT PAYMENT',
      name: 'Edit NFT (Confirmation)',
      hidden: true
    },
  }

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      {updateNFTPayment ?
        <PageHeader
          tabs={tabsPayment}
          currentTab={currentTabNFTUpdate}
          setCurrentTab={() => { }}
          title={tabsPayment[currentTabNFTUpdate]?.title}
          description="Update NFT metadata, supply limits, pricing, and deployment settings for the selected asset."
        />
       :
        <PageHeader tabs={tabs} currentTab={'edit'} title={nftData?.name} description={nftData?.description} />}
      
 
      {updateNFTPayment?
        <UpdateNFTConfirmation
          nftData={dataEdit}
          setNftData={setNftData}
          handleDraftNft={handleUpdate}
          setCurrentTab={setUpdateNFTPayment}
          typeConfirmation="update"
        />
       :
        <DashContent>
          <div className="dash-content-panel">
            <div className="dash-content-inner">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-800/90 p-6 shadow-card sm:p-8">
              {nftData && (
                <Formik
                  initialValues={{
                    name: nftData?.name ? nftData.name : '',
                    description: nftData?.description ? nftData.description : '',
                    message: nftData?.message ? nftData.message : '',
                    is_free: typeof nftData.is_free !== 'undefined' ? nftData?.is_free : null,
                    copies: nftData?.copies ? nftData.copies : 0,
                    price: nftData?.price && !nftData.is_free ? nftData.price : 0,
                    image: nftData?.image ? nftData.image : null,
                    royalties: nftData?.royalties ?? 0,
                  }}
                  validationSchema={editNFTSchema}
                  validateOnChange={true}
                  validateOnBlur={false}
                  onSubmit={async (val) => {
                    await sleep(500);
                    handleUpdate(val);
                  }}
                >
                  {({ isSubmitting, values, setFieldValue,setFieldError, errors }) => {
                    return (
                      <Form className="flex flex-col gap-[30px]">
                        {nftData?.image && (
                          <div className="mb-2 flex flex-col gap-2">
                            <p className="form-field-label">Current NFT</p>
                            <img
                              src={
                                typeof nftData.image === 'string' && nftData.image.startsWith('data:')
                                  ? nftData.image
                                  : `${process.env.REACT_APP_API}/uploads/${nftData.image}`
                              }
                              alt={'current nft'}
                              className="h-28 w-28 rounded-xl border border-slate-700/80 object-cover"
                            />
                          </div>
                        )}
                        <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                          <Input
                            required
                            errors={errors}
                            label={'NFT Name'}
                            fieldName={'name'}
                            placeholder={'Enter Your NFT name...'}
                          />
                          <div className="flex flex-col">
                            <FileInput
                              accept={'image/png, image/jpeg'}
                              label={'NFT Image'}
                              fieldName={'image'}
                              
                              onChange={(event) => {const extension = event.currentTarget.files[0].name.split('.').pop();
                                if(extension === "png" || extension === "jpeg" || extension === "jpg"){
                                  setNftImage(event.currentTarget.files[0]);
                                  setFieldError("image",null)
                                }
                                else
                                  setFieldError("image","Uploading this file is not allowed")
                                }}
                              buttonText={'Add your NFT Image (Jpeg or PNG)'}
                              required
                              errors={errors}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                          <div className="flex h-full flex-col flex-wrap">
                            <TextField
                              errors={errors}
                              required
                              label={'Add a description'}
                              fieldName={'description'}
                              rows={10}
                              placeholder={'Add a description...'}
                            />
                          </div>
                          <div className="text-area-wrapper">
                            <TextField
                              errors={errors}
                              required
                              label={'Secret message'}
                              fieldName={'message'}
                              rows={10}
                              placeholder={'Add a message...'}
                            />
                            <p className="field-info">
                              This will be the first interaction with customer in case of resell
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                          <div className="flex flex-col">
                            <p className="form-field-label">
                              Do you want to sell your NFT? <span className="ml-1.5 text-sm text-[#eb0000]">*</span>
                            </p>
                           <div className='d-flex mt-2'>
                              <Checkbox
                                fieldName={'Yes'}
                                onChange={() => setFieldValue('is_free', false)}
                                label={'Yes'}
                                checked={!values.is_free && values.is_free !== null}
                              />
                              <Checkbox
                                fieldName={'No'}
                                onChange={() => {
                                  setFieldValue('is_free', true);
                                  setFieldValue('price', 0);
                                }}
                                label={'No'}
                                checked={values.is_free}
                              />
                           </div>
                            {errors && errors.is_free && <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#eb0000]"> {errors.is_free}</p>}
                          </div>

                        </div>
                        <div className="flex gap-4">
                          <div className="input-container">
                            <Input
                              type={'number'}
                              errors={errors}
                              required={!values.is_free}
                              disabled={values.is_free}
                              fieldName={'price'}
                              label={'What will be the price of sale?'}
                              onChange={(e) => {
                                setFieldValue('price', parseInt(e.target.value));
                              }}
                            />
                          </div>
                          <div className="input-container">
                            <Input
                              type={'number'}
                              errors={errors}
                              required
                              fieldName={'copies'}
                              label={`How many copies do you want to ${!values.is_free ? 'sell' : 'give'}?`}
                              onChange={(e) => {
                                setFieldValue('copies', parseInt(e.target.value));
                              }}
                            />
                          </div>
                          <div className="input-container">
                            <Input
                              required
                              errors={errors}
                              fieldName={'royalties'}
                              label={`Royalties (Percentage Fee)`}
                              type={'number'}
                              placeholder={'0.00 - 50'}
                            />
                            <p className="field-info">Only available for paid subscription</p>
                          </div>

                        </div>
                        <p className="mb-2.5 mt-[30px] self-end text-sm text-slate-300">
                          The service fee of minting your NFT will be {values.copies} x 3 $ ={' '}
                          <strong className="text-white">{values.copies * 3} $</strong>
                        </p>
                        <div className="mt-[30px] flex justify-center gap-4">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              navigate('/dashboard/nfts');
                            }}
                            className="btn-outline-white"
                          >
                            Go back
                          </button>
                          <button className="btn-action" type="submit">
                            {isSubmitting ? <span>Validate ...</span> : <span>Validate</span>}
                          </button>
                        </div>
                      </Form>
                    );
                  }}
                </Formik>
              )}
              </div>
            </div>
          </div>
        </DashContent>
      
      }

    </main>
  );
};

export default UpdateNft;
