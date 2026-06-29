import React, {useContext, useState} from 'react';
import NftsNavigation from "../../components/micro/NftsNavigation";
import DashContent from "../../components/micro/DashContent";
import {PageHeader} from "../../components/PageHeader";
import {useSelector} from "react-redux";
import {IntlTelInputByIp} from "../../components/IntlTelInputByIp";
import {ModalContext} from "../../context/ModalContext";
import {brandAskForChanges} from "../../api";

const UserProfile = () => {
  const { setContent, handleOpen, handleClose } = useContext(ModalContext);
  const user = useSelector((state) => state.auth.value.user);
  const [formResult, setFormResult] = useState('');
  const [formError, setFormError] = useState('');

  const showPopup = () => {
    setFormResult('');
    setFormError('');

    setContent(
      <form onSubmit={handleSubmit} className="form" style={{ width: '100%', padding: '50px 80px' }}>
        <div className="mb-6 w-full">
          <label style={{color: 'white'}} htmlFor="message">Please describe the fields you need to change</label>
          <textarea
            id="message"
            name="message"
            required
            style={{ width: '100%' }}
          />
        </div>

        <button className="btn-outline-white w-full" type="submit" style={{ width: '100%' }}>
          Send
        </button>
      </form>
    );

    handleOpen();
  }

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
  }

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <div className="flex w-full flex-row flex-wrap overflow-hidden max-md:flex-col">
        <NftsNavigation kyc />
        <DashContent>
          <PageHeader
            tabs={false}
            currentTab={"Account Profile"}
            title={"Account Profile (KYC)"}
            description="View and manage account profile data, contact information, and KYC records associated with your user identity."
          />

          <div className="flex min-w-0 max-w-full flex-1 flex-col gap-8 bg-mesh-gradient py-10">
            <div className="mx-auto w-3/4 max-md:w-[calc(100%-44px)]">
              <div className="flex flex-col gap-[30px]">

                <div>
                  <p>
                    If you want to change your informations,
                    <span style={{cursor: 'pointer'}} onClick={showPopup}> please click here</span>.
                  </p>
                </div>

                {formResult === 'pending' && (
                  <div className="mb-4 w-full rounded bg-yellow-500 px-5 py-3 text-white">
                    The email is on the way, please wait, it won't be long.
                  </div>
                )}
                {formResult === 'OK' && (
                  <div className="mb-4 w-full rounded bg-green-600 px-5 py-3 text-white">
                    Email was successfully sent to the admin.
                  </div>
                )}
                {formResult === 'KO' && (
                  <div className="w-full rounded border border-[#f5c6cb] bg-[#f8d7da] px-5 py-3 text-sm text-[#721c24]">{formError}</div>
                )}

                <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'first_name'}>First Name</label>
                    <input disabled value={user?.first_name} id={'first_name'} />
                  </div>
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'last_name'}>Name</label>
                    <input disabled value={user?.last_name} id={'last_name'} />
                  </div>
                </div>
                <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'company'}>Company</label>
                    <input disabled value={user?.company} id={'company'} />
                  </div>
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'job_title'}>Job Title</label>
                    <input disabled value={user?.job_title} id={'job_title'} />
                  </div>
                </div>
                <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'phone'}>Phone number</label>
                    <IntlTelInputByIp
                      style={{ paddingRight: 0 }}
                      value={user?.phone}
                      disabled
                    />
                  </div>
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'company_location'}>Company Location</label>
                    <input disabled value={user?.company_location} id={'company_location'} />
                  </div>
                </div>
                <div className="grid grid-cols-2 items-center gap-[30px] max-[425px]:grid-cols-1">
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'email'}>Email</label>
                    <input disabled value={user?.email} id={'email'} />
                  </div>
                  <div className="flex h-full flex-col flex-wrap" >
                    <label htmlFor={'company_website'}>Company Website</label>
                    <input disabled value={user?.company_website} id={'company_website'} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DashContent>
      </div>
    </main>
  );
};

export default UserProfile;
