const { parseBodyFields } = require('./parseBody');

const JSON_FIELDS = ['fields', 'keywords', 'keyword_ids'];

function parseJsonField(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function parseCampaignBody(body = {}) {
  const parsed = parseBodyFields(body);

  JSON_FIELDS.forEach((key) => {
    if (parsed[key] !== undefined) {
      parsed[key] = parseJsonField(parsed[key]);
    }
  });

  delete parsed.removeCover;
  delete parsed.removeLogo;

  return parsed;
}

module.exports = { parseCampaignBody };
