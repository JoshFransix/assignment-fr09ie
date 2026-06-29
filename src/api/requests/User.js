import Api from '../Api';

/**
 * Only admin users can access this endpoint
 * @returns array of users
 */
export const getAllUsers = async () =>
  await Api.http({
    method: 'get',
    url: '/users/all',
  });

export const validateUserByEmail = async (email, campaignId) => {
  const res = await Api.http({
    method: 'post',
    url: '/check-lead-in-campaign',
    body: { email: String(email || '').trim().toLowerCase(), campaignId },
  });
  const inCampaign = Boolean(res?.inCampaign ?? res?.exists);
  return {
    lead: res?.lead ?? null,
    inCampaign,
  };
};

export const brandAskForChanges = async (message) =>
  await Api.http({
    method: 'post',
    url: '/users/ask-for-changes',
    body: { message },
  });
