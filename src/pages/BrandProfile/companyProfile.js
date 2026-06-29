import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

import NftsNavigation from '../../components/micro/NftsNavigation';
import DashContent from '../../components/micro/DashContent';
import { PageHeader } from '../../components/PageHeader';
import { ModalContext } from '../../context/ModalContext';
import { brandAskForChanges, getUserKYB } from '../../api';
import {
  Label,
  inputClassName,
  cardSurface,
  AlertBanner,
  InputsTwoCells,
  btnAction,
} from '../../components/ui';
import { cn } from '../../components/ui/cn';

const readonlyInputClass = cn(inputClassName, 'cursor-not-allowed bg-slate-800/60 text-slate-300');

const CompanyProfile = () => {
  const { setContent, handleOpen, handleClose } = useContext(ModalContext);
  const [formResult, setFormResult] = useState('');
  const [formError, setFormError] = useState('');
  const [kyb, setKyb] = useState({});
  const [industry, setIndustry] = useState({});
  const [customer, setCustomer] = useState({});
  const [compType, setCompType] = useState({});

  const user = useSelector((state) => state.auth.value.user);

  const industries = [
    { name: 'Agriculture', _id: 'agriculture' },
    { name: 'Advertising', _id: 'advertising' },
    { name: 'Chemical industries', _id: 'chemical-industries' },
    { name: 'Commerce', _id: 'commerce' },
    { name: 'Construction', _id: 'construction' },
    { name: 'Education', _id: 'education' },
    { name: 'Entertainment', _id: 'entertainment' },
    { name: 'Financial & insurance', _id: 'financial-insurance' },
    { name: 'Food & drink', _id: 'food-drink' },
    { name: 'Health services', _id: 'health-services' },
    { name: 'hotels-tourism', _id: 'hotels-tourism' },
    { name: 'Marketing & digital services', _id: 'marketing-digital-services' },
    { name: 'News & media', _id: 'news-media' },
    { name: 'Sport', _id: 'sport' },
    { name: 'Technology', _id: 'technology' },
    { name: 'Textiles & clothing', _id: 'textiles-clothing' },
    { name: 'Transport', _id: 'transport' },
  ];

  const types = [
    { name: 'Corporation', _id: 'corporation' },
    { name: 'Limited liability company', _id: 'llc' },
    { name: 'Nonprofit organization', _id: 'nonprofit' },
    { name: 'Partnership', _id: 'partnership' },
    { name: 'Sole proprietorship', _id: 'sole-proprietorship' },
  ];

  const customers = [
    { _id: 'BtoB', name: 'BtoB' },
    { _id: 'BtoC', name: 'BtoC' },
    { _id: 'BtoBtoC', name: 'BtoBtoC' },
  ];

  useEffect(() => {
    getUserKYB()
      .then(({ kyb: kybData }) => {
        if (kybData) {
          setKyb(kybData);

          const filteredIndustries = industries.filter((item) => item._id === kybData?.industry);
          if (filteredIndustries.length) setIndustry(filteredIndustries[0]);

          const filteredTypes = types.filter((item) => item._id === kybData?.comp_type);
          if (filteredTypes.length) setCompType(filteredTypes[0]);

          const filteredCustomers = customers.filter((item) => item._id === kybData?.customers);
          if (filteredCustomers.length) setCustomer(filteredCustomers[0]);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showPopup = () => {
    setFormResult('');
    setFormError('');

    setContent(
      <form onSubmit={handleSubmit} className="w-full space-y-6 p-6 sm:p-10">
        <div className="w-full">
          <Label htmlFor="message" className="text-white">
            Please describe the fields you need to change
          </Label>
          <textarea
            id="message"
            name="message"
            required
            className={cn(
              inputClassName,
              'mt-2 min-h-[140px] resize-none bg-slate-900/90 text-slate-100'
            )}
          />
        </div>
        <button className="btn-outline-white w-full" type="submit">
          Send
        </button>
      </form>
    );

    handleOpen();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormResult('pending');

    brandAskForChanges(e.target[0].value)
      .then(() => {
        setFormResult('OK');
      })
      .catch((error) => {
        setFormResult('KO');
        setFormError(error.message);
      });

    handleClose();
  };

  const ReadOnlyField = ({ id, label, value }) => (
    <div className="flex h-full flex-col">
      <Label htmlFor={id}>{label}</Label>
      <input disabled value={value || ''} id={id} className={readonlyInputClass} readOnly />
    </div>
  );

  return (
    <main className="min-h-[calc(100vh-185.66px)] page-enter">
      <div className="flex w-full flex-row flex-wrap overflow-hidden max-md:flex-col">
        <NftsNavigation kyc />
        <DashContent>
          <PageHeader
            tabs={false}
            currentTab="Company Profile"
            title="Company profile (KYB)"
            description="View your verified company details or complete Know Your Business verification to activate campaigns and NFT distribution."
          />

          <div className="flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10">
            <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
              {user?.kyb_passed ? (
                <div className={cn(cardSurface, 'space-y-8')}>
                  <p className="text-sm text-slate-600">
                    If you need to update your information,{' '}
                    <button
                      type="button"
                      className="border-none bg-transparent p-0 font-semibold text-primary hover:text-button-text hover:underline"
                      onClick={showPopup}
                    >
                      request a change here
                    </button>
                    .
                  </p>

                  {formResult === 'pending' && (
                    <AlertBanner variant="info">
                      The email is on the way, please wait — it won&apos;t be long.
                    </AlertBanner>
                  )}
                  {formResult === 'OK' && (
                    <AlertBanner variant="success">
                      Email was successfully sent to the admin.
                    </AlertBanner>
                  )}
                  {formResult === 'KO' && <AlertBanner>{formError}</AlertBanner>}

                  <InputsTwoCells>
                    <ReadOnlyField id="comp_legal_name" label="Company legal name" value={kyb?.comp_legal_name} />
                    <ReadOnlyField
                      id="comp_registration"
                      label="Company registration number"
                      value={kyb?.comp_registration}
                    />
                  </InputsTwoCells>
                  <InputsTwoCells>
                    <ReadOnlyField id="comp_country" label="Country" value={kyb?.comp_address} />
                    <ReadOnlyField id="city" label="City" value={kyb?.city} />
                  </InputsTwoCells>
                  <InputsTwoCells>
                    <ReadOnlyField id="comp_address" label="Address" value={kyb?.comp_address} />
                    <ReadOnlyField id="zip" label="ZIP code" value={kyb?.zip} />
                  </InputsTwoCells>
                  <InputsTwoCells>
                    <ReadOnlyField id="phone_number" label="Phone number" value={kyb?.phone_number} />
                    <ReadOnlyField id="customers" label="Customers" value={customer?.name} />
                  </InputsTwoCells>
                  <InputsTwoCells>
                    <ReadOnlyField id="comp_type" label="Company type" value={compType?.name} />
                    <ReadOnlyField id="industry" label="Industry" value={industry?.name} />
                  </InputsTwoCells>
                  <div className="flex flex-col">
                    <Label htmlFor="description">Description</Label>
                    <textarea
                      id="description"
                      name="description"
                      disabled
                      className={cn(readonlyInputClass, 'min-h-[160px] resize-none pt-3')}
                      value={kyb?.description || ''}
                      readOnly
                    />
                  </div>
                </div>
              ) : (
                <div className={cn(cardSurface, 'text-center')}>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl">
                    ⏳
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-slate-100">KYB not validated yet</h3>
                  <p className="mb-6 text-sm leading-relaxed text-slate-600">
                    Your company profile has not been verified. Complete the KYB form on your dashboard
                    to submit your business details for review.
                  </p>
                  <Link to="/dashboard" className={btnAction}>
                    Complete KYB verification
                  </Link>
                </div>
              )}
            </div>
          </div>
        </DashContent>
      </div>
    </main>
  );
};

export default CompanyProfile;
