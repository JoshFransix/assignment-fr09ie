const path = require('path');
const campaignStore = require('../campaigns/store');
const nftStore = require('../nfts/store');
const leadStore = require('../leads/store');
const { sanitizeUser, findById: findUserById } = require('../auth/store');

const questionsData = require(path.join(__dirname, '../../src/config/questions.json'));

const questionById = new Map(
  questionsData.map((question, index) => {
    const id = question._id || question.formName || `question-${index}`;
    return [id, { ...question, _id: id }];
  })
);

function normalizeKeywords(keywords) {
  if (!Array.isArray(keywords)) return [];
  return keywords
    .map((keyword) => {
      if (typeof keyword === 'string') return keyword.trim();
      if (keyword && typeof keyword.word === 'string') return keyword.word.trim();
      return '';
    })
    .filter(Boolean);
}

function enrichCampaignFields(fields = []) {
  if (!Array.isArray(fields)) return [];
  return fields
    .map((field, index) => {
      const question = questionById.get(field.id);
      return {
        ...field,
        placeholder: question?.question || field.placeholder || field.id || '—',
        type: question?.type || field.type || 'text',
        required: Boolean(field.required),
        order:
          typeof field.order === 'number'
            ? field.order
            : (question?.preSelectedOrder ?? index),
      };
    })
    .sort((a, b) => a.order - b.order);
}

function normalizeLeadEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function enrichCampaign(campaign) {
  if (!campaign) return null;
  const leads = leadStore.listByCampaignId(campaign._id).map((lead) => {
    const user = lead.user_id ? sanitizeUser(findUserById(lead.user_id)) : null;
    return { ...lead, user };
  });
  const nft = campaign.nft_id ? nftStore.findById(campaign.nft_id) : null;
  const user = campaign.user_id ? sanitizeUser(findUserById(campaign.user_id)) : null;

  return {
    ...campaign,
    keywords: normalizeKeywords(campaign.keywords),
    fields: enrichCampaignFields(campaign.fields),
    leads,
    nft,
    user,
  };
}

function enrichNft(nft) {
  if (!nft) return null;
  const campaign = nft.campaign_id ? campaignStore.findById(nft.campaign_id) : null;
  return {
    ...nft,
    campaign: campaign ? enrichCampaign(campaign) : null,
    address: nft.address || nft.contract_address || '',
  };
}

function enrichNfts(nfts) {
  return nfts.map(enrichNft);
}

function enrichBrandUser(user) {
  if (!user) return null;
  const campaigns = campaignStore.listForUser(user._id).map(enrichCampaign);
  const nfts = enrichNfts(nftStore.listForBrand(user._id));
  return { ...user, campaigns, nfts };
}

function enrichLeadForAdmin(lead) {
  if (!lead) return null;

  const user = lead.user_id ? sanitizeUser(findUserById(lead.user_id)) : null;
  const email = normalizeLeadEmail(lead.email);

  const relatedLeads = leadStore.listAll().filter((entry) => {
    if (lead.user_id && entry.user_id === lead.user_id) {
      return true;
    }
    return normalizeLeadEmail(entry.email) === email;
  });

  const campaignMap = new Map();
  relatedLeads.forEach((entry) => {
    const campaign = enrichCampaign(campaignStore.findById(entry.campaign_id));
    if (campaign) {
      campaignMap.set(campaign._id, campaign);
    }
  });

  const campaigns = Array.from(campaignMap.values());
  const nfts = user ? enrichNfts(nftStore.listForUser(user)) : [];

  return {
    ...lead,
    first_name: lead.first_name || user?.first_name || '',
    last_name: lead.last_name || user?.last_name || '',
    phone: lead.phone || lead.phone_number || user?.phone || user?.phone_number || '',
    campaign: enrichCampaign(campaignStore.findById(lead.campaign_id)),
    campaigns,
    nfts,
    user,
    image: user?.avatar || null,
  };
}

module.exports = {
  enrichCampaign,
  enrichNft,
  enrichNfts,
  enrichBrandUser,
  enrichLeadForAdmin,
};
