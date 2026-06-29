import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getInitialNft } from './nftSlice';
import { toast } from 'react-toastify';
import { getInitialCounts } from './dashboardSlice';
import { ApiAxios } from '../api/Api';
import { buildCampaignFormData } from '../utils/buildCampaignFormData';

export const getInitialCampaigns = createAsyncThunk(
  'campaign/get',
  async (_unused, { rejectWithValue }) => {
    try {
      const { data } = await ApiAxios.get(`/campaigns`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateFreshCampaigns = createAsyncThunk(
  'campaign/updateFreshCampaigns',
  async (campaigns, { dispatch }) => {
    await dispatch(getInitialCounts({}));

    return campaigns;
  }
);

export const getSuperUserCampaigns = createAsyncThunk(
  'campaign/get/superuser',
  async (_unused, { getState, rejectWithValue }) => {
    try {
      const { data } = await ApiAxios.get(`/campaigns/superuser`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateSuperuserCampaigns = createAsyncThunk(
  'campaign/updateSuperuserCampaigns',
  async (campaigns, { dispatch }) => {
    await dispatch(getInitialCounts({}));

    return campaigns;
  }
);

export const deleteCampaign = createAsyncThunk(
  'campaign/delete',
  async ({ campaign, type }, { rejectWithValue, dispatch }) => {
    try {
      const { data } = await ApiAxios.delete(`/campaigns/${campaign._id}`);

      await dispatch(updateFreshCampaigns(data.campaigns));

      return {
        type,
        data
      };
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateCampaign = createAsyncThunk(
  'campaign/update',
  async ({ campaign, type, rejectMessage }, { rejectWithValue, dispatch }) => {
    try {
      const patchCampaign = async (payload) => {
        const { data } = await ApiAxios.patch(
          `/campaigns/${campaign._id}`,
          buildCampaignFormData(payload)
        );
        await dispatch(updateFreshCampaigns(data.campaigns));
        return data;
      };

      if (type === 'draft') {
        return patchCampaign(campaign);
      }
      if (campaign.nft_id) {
        dispatch(getInitialNft({}));
      }
      if (type === 'adminApproval' && campaign.nft_id) {
        return patchCampaign({ ...campaign, status: 'adminApproval' });
      }
      if (type === 'live') {
        if (!campaign.nft_id) {
          return rejectWithValue({ message: 'Link an NFT before going live.' });
        }
        return patchCampaign({
          ...campaign,
          status: 'live',
          started_at: new Date().toISOString(),
        });
      }
      if (type === 'cancel' && campaign.nft_id) {
        return patchCampaign({
          ...campaign,
          status: 'draft',
          canceled_at: new Date().toISOString(),
        });
      }
      return rejectWithValue({ message: 'Invalid campaign update type' });
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const createCampaign = createAsyncThunk(
  'campaign/create',
  async ({ campaign }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await ApiAxios.post(`/campaigns`, buildCampaignFormData(campaign));

      await dispatch(updateFreshCampaigns(data.campaigns));
      dispatch(getInitialNft({}));

      return data;
    } catch (err) {
      const message = err.response?.data?.message || 'Could not create campaign';
      toast.error(message, { position: toast.POSITION.TOP_RIGHT });
      return rejectWithValue(err.response?.data || { message });
    }
  }
);

export const approveCampaign = createAsyncThunk(
  'campaign/approve',
  async ({ campaign, goLive = false }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await ApiAxios.post(`/campaigns/${campaign._id}/approve`, {
        id: campaign._id,
        goLive,
      });
      await dispatch(updateSuperuserCampaigns(data.superuserCampaigns));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const goLiveCampaign = createAsyncThunk(
  'campaign/goLive',
  async ({ campaign }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await ApiAxios.post(`/campaigns/${campaign._id}/go-live`);
      await dispatch(updateFreshCampaigns(data.campaigns));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: err.message });
    }
  }
);

export const refuseCampaign = createAsyncThunk(
  'campaign/refuse',
  async ({ campaign, refusalMessage }, { dispatch, getState }) => {
    try {
      const { data } = await ApiAxios.post(`/campaigns/${campaign._id}/refuse`, {
        id: campaign._id,
        refusalMessage
      });
      await dispatch(updateSuperuserCampaigns(data.superuserCampaigns));
      return data;
    } catch (err) {
      console.log(err);
    }
  }
);

const campaignBuilder = (state, { payload }) => {
  const draftCampaigns = [];
  const adminApprovalCampaigns = [];
  const adminApprovedCampaigns = [];
  const adminRefusedCampaigns = [];
  const liveCampaigns = [];
  const finishedCampaigns = [];
  
  // Extract campaigns array from payload
  const campaigns = Array.isArray(payload) ? payload : (payload?.campaigns || []);
  
  campaigns.forEach((campaign) => {
    if (campaign.status === 'draft') draftCampaigns.push(campaign);
    if (campaign.status === 'adminApproval') adminApprovalCampaigns.push(campaign);
    if (campaign.status === 'adminApproved') adminApprovedCampaigns.push(campaign);
    if (campaign.status === 'ready') adminApprovedCampaigns.push(campaign);
    if (campaign.status === 'adminRefused') adminRefusedCampaigns.push(campaign);
    if (campaign.status === 'live') liveCampaigns.push(campaign);
    if (campaign.status === 'finished' || campaign.status === 'ended') finishedCampaigns.push(campaign);
  });
  
  state.draft = [
    ...adminApprovedCampaigns,
    ...adminRefusedCampaigns,
    ...adminApprovalCampaigns,
    ...draftCampaigns
  ];
  state.live = liveCampaigns;
  state.whitelisted = finishedCampaigns;
  state.totalCount = campaigns.length;
};

const CampaignSlice = createSlice({
  name: 'campaign',
  initialState: {
    draft: [],
    whitelisted: [],
    live: [],
    superUser: [],
    totalCount: 0
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getInitialCampaigns.fulfilled, campaignBuilder);
    builder.addCase(updateFreshCampaigns.fulfilled, campaignBuilder);
    builder.addCase(getSuperUserCampaigns.fulfilled, (state, { payload }) => {
      const campaigns = Array.isArray(payload) ? payload : (payload?.superuserCampaigns || []);
      state.superUser = campaigns;
      state.totalCount = campaigns.length;
    });
    builder.addCase(updateSuperuserCampaigns.fulfilled, (state, { payload }) => {
      const campaigns = Array.isArray(payload) ? payload : (payload?.superuserCampaigns || []);
      state.superUser = campaigns;
      state.totalCount = campaigns.length;
    });
    builder.addCase(deleteCampaign.fulfilled, (state, { payload }) => {
      toast.success('Successfully deleted campaign!', {
        position: toast.POSITION.TOP_RIGHT
      });
    });
    builder.addCase(updateCampaign.fulfilled, (state) => {
      toast.success('Successfully updated campaign!', {
        position: toast.POSITION.TOP_RIGHT,
      });
    });
    builder.addCase(goLiveCampaign.fulfilled, () => {
      toast.success('Campaign is now live!', {
        position: toast.POSITION.TOP_RIGHT,
      });
    });
    builder.addCase(approveCampaign.fulfilled, () => {
      toast.success('Campaign review updated', {
        position: toast.POSITION.TOP_RIGHT,
      });
    });
  }
});

export default CampaignSlice.reducer;
