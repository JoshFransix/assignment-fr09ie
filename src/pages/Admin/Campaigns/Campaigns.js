import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import DashContent from '../../../components/micro/DashContent';
import SuperAdminTable from '../../../components/CampaignTable/SuperAdminTable';
import { modalClassNames } from '../../../context/ModalContext';
import { approveCampaign, getSuperUserCampaigns, refuseCampaign } from '../../../store/campaignSlice';
import { getInitialCounts } from '../../../store/dashboardSlice';
import { alertError } from '../../../components/ui';
import { toast } from 'react-toastify';

import Modal from 'react-modal';

export const AdminCampaignsPage = () => {
  const dispatch = useDispatch();
  const campaigns = useSelector((state) => state.campaigns.superUser);
  const [openApprove, setOpenApprove] = useState(false);
  const [openReject, setOpenReject] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [refusalMessage, setRefusalMessage] = useState('');
  const [actionError, setActionError] = useState(null);

  React.useEffect(() => {
    dispatch(getSuperUserCampaigns({}));
    dispatch(getInitialCounts({}));
  }, [dispatch]);

  const closeApprove = () => {
    setOpenApprove(false);
    setSelectedCampaign(null);
    setActionError(null);
  };

  const runApprove = async (goLive) => {
    if (!selectedCampaign) return;
    setActionError(null);
    try {
      await dispatch(approveCampaign({ campaign: selectedCampaign, goLive })).unwrap();
      toast.success(goLive ? 'Campaign approved and live' : 'Campaign approved', {
        position: toast.POSITION.TOP_RIGHT,
      });
      closeApprove();
    } catch (err) {
      setActionError(err?.message || 'Could not approve campaign');
    }
  };

  return (
    <DashContent>
      <Modal isOpen={openApprove} onRequestClose={closeApprove} {...modalClassNames}>
        <div className="w-full text-center text-slate-100">
          <h2 className="text-xl font-semibold">Approve {selectedCampaign?.name}?</h2>
          <p className="mt-3 text-sm text-slate-400">
            Approve for the brand to publish, or approve and set the campaign live immediately (requires linked NFT).
          </p>
          {actionError && <div className={`${alertError} mt-4 text-left`}>{actionError}</div>}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button type="button" className="btn-outline-white w-full sm:w-auto" onClick={closeApprove}>
            Cancel
          </button>
          <button type="button" className="btn-outline-white w-full sm:w-auto" onClick={() => runApprove(false)}>
            Approve only
          </button>
          <button
            type="button"
            className="btn-action w-full sm:w-auto"
            disabled={!selectedCampaign?.nft_id}
            onClick={() => runApprove(true)}
          >
            Approve & go live
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={openReject}
        onRequestClose={() => {
          setOpenReject(false);
          setSelectedCampaign(null);
        }}
        {...modalClassNames}
      >
        <div className="w-full text-center text-slate-100">
          <h2 className="text-xl font-semibold">Reject {selectedCampaign?.name}?</h2>
          <div className="relative mt-4 flex w-full flex-col text-left">
            <label htmlFor="refusal" className="mb-2 text-sm text-slate-300">
              Refusal message
            </label>
            <input
              id="refusal"
              onChange={(e) => setRefusalMessage(e.target.value)}
              type="text"
              placeholder="Reason for refusal"
              className="form-input w-full"
            />
          </div>
        </div>
        <div className="mt-8 flex justify-center gap-4">
          <button
            type="button"
            className="btn-outline-white w-full"
            onClick={() => {
              setOpenReject(false);
              setSelectedCampaign(null);
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-action w-full"
            disabled={refusalMessage === ''}
            onClick={() => {
              dispatch(refuseCampaign({ campaign: selectedCampaign, refusalMessage }));
              setOpenReject(false);
              setSelectedCampaign(null);
            }}
          >
            Reject
          </button>
        </div>
      </Modal>

      <div className="dash-content-panel">
        <div className="dash-content-inner">
          <div className="mb-8 text-2xl font-semibold text-slate-100">
            {campaigns?.length ?? 0} campaign(s) total
            {campaigns?.some((c) => c.status === 'adminApproval') && (
              <span className="mt-1 block text-base font-normal text-slate-400">
                {campaigns.filter((c) => c.status === 'adminApproval').length} awaiting review
              </span>
            )}
          </div>
          <div className="max-w-full overflow-x-auto">
            {campaigns.length > 0 ? (
              <SuperAdminTable
                setOpenApprove={setOpenApprove}
                setOpenReject={setOpenReject}
                setSelectedCampaign={setSelectedCampaign}
              />
            ) : (
              <p className="rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-12 text-center text-slate-400">
                No campaigns yet
              </p>
            )}
          </div>
        </div>
      </div>
    </DashContent>
  );
};
