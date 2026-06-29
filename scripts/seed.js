/**
 * Seed local dev data: superadmin, demo brand, live campaign + NFT for consumer flows.
 * Run: node scripts/seed.js
 */
const path = require('path');
const crypto = require('crypto');

process.chdir(path.join(__dirname, '..'));

const { hashPassword } = require('../server/auth/password');
const {
  findByEmail,
  saveUser,
  sanitizeUser,
} = require('../server/auth/store');
const campaignStore = require('../server/campaigns/store');
const nftStore = require('../server/nfts/store');

const SUPERADMIN_EMAIL = 'admin@blaiexs.local';
const SUPERADMIN_PASSWORD = 'Admin123!@#';
const DEMO_BRAND_EMAIL = 'brand@blaiexs.local';
const DEMO_BRAND_PASSWORD = 'Brand123!@#';
const DEMO_CONSUMER_EMAIL = 'consumer@blaiexs.local';
const DEMO_CONSUMER_PASSWORD = 'Consumer123!@#';
const DEMO_CAMPAIGN_SLUG = 'demo-drop';

function upsertUser(user) {
  const existing = findByEmail(user.email);
  if (existing) {
    Object.assign(existing, user, { email: existing.email, _id: existing._id });
    return saveUser(existing);
  }
  return saveUser({ ...user, _id: crypto.randomUUID() });
}

function seedCampaignAndNft(brandId) {
  const existing = campaignStore.findBySlug(DEMO_CAMPAIGN_SLUG);
  if (existing) {
    const hasPhone = (existing.fields || []).some((f) => f.id === 'phone_number');
    const campaign = hasPhone
      ? existing
      : campaignStore.update(existing._id, {
          ...existing,
          fields: [...(existing.fields || []), { id: 'phone_number', required: true }],
        });
    return { campaign, nft: campaign.nft_id ? nftStore.findById(campaign.nft_id) : null };
  }

  const campaign = campaignStore.create({
    name: 'Demo NFT Drop',
    slug: DEMO_CAMPAIGN_SLUG,
    status: 'live',
    user_id: brandId,
    description: 'Sample live campaign for consumer registration and NFT claim testing.',
    fields: [
      { id: 'email', required: true },
      { id: 'password', required: true },
      { id: 'first_name', required: true },
      { id: 'last_name', required: true },
      { id: 'username', required: true },
      { id: 'phone_number', required: true },
    ],
  });

  const nft = nftStore.create({
    name: 'Demo Collectible',
    description: 'Claim this NFT after registering for the demo campaign.',
    status: 'live',
    user_id: brandId,
    campaign_id: campaign._id,
    copies: 100,
    is_free: true,
    price: 0,
    paid: true,
  });

  campaignStore.update(campaign._id, { ...campaign, nft_id: nft._id });

  return { campaign, nft };
}

function main() {
  const superadmin = upsertUser({
    email: SUPERADMIN_EMAIL,
    passwordHash: hashPassword(SUPERADMIN_PASSWORD),
    first_name: 'Super',
    last_name: 'Admin',
    confirmed: true,
    wallet: null,
    is_superadmin: true,
    kyb_passed: true,
    company: 'BLAIEXS',
    created_at: new Date().toISOString(),
  });

  const brand = upsertUser({
    email: DEMO_BRAND_EMAIL,
    passwordHash: hashPassword(DEMO_BRAND_PASSWORD),
    first_name: 'Demo',
    last_name: 'Brand',
    company: 'Demo Company',
    company_location: 'United States',
    company_website: 'https://example.com',
    confirmed: true,
    wallet: null,
    is_superadmin: false,
    kyb_passed: true,
    created_at: new Date().toISOString(),
  });

  const consumer = upsertUser({
    email: DEMO_CONSUMER_EMAIL,
    passwordHash: hashPassword(DEMO_CONSUMER_PASSWORD),
    first_name: 'Demo',
    last_name: 'Consumer',
    username: 'democonsumer',
    confirmed: true,
    wallet: true,
    is_superadmin: false,
    keyword_ids: [],
    email_opt_in: false,
    commercial_opt_in: false,
    created_at: new Date().toISOString(),
  });

  const { campaign, nft } = seedCampaignAndNft(brand._id);

  console.log('\nSeed complete.\n');
  console.log('Superadmin:', SUPERADMIN_EMAIL, '/', SUPERADMIN_PASSWORD);
  console.log('Brand:     ', DEMO_BRAND_EMAIL, '/', DEMO_BRAND_PASSWORD);
  console.log('Consumer:  ', DEMO_CONSUMER_EMAIL, '/', DEMO_CONSUMER_PASSWORD);
  console.log('\nDemo campaign (live):');
  console.log(`  Register: http://localhost:3624/auth/register/campaign/${DEMO_CAMPAIGN_SLUG}`);
  console.log(`  Claim:    http://localhost:3624/wallet/get-nft/${DEMO_CONSUMER_EMAIL}/${campaign._id}`);
  console.log(`  NFT id:   ${nft?._id}`);
  console.log('\nUsers:', [superadmin, brand, consumer].map((u) => sanitizeUser(u).email).join(', '));
  console.log('');
}

main();
