const FILE_FIELDS = new Set(['cover', 'logo']);

export function buildCampaignFormData(campaign = {}) {
  const formData = new FormData();

  Object.entries(campaign).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (FILE_FIELDS.has(key)) {
      if (value instanceof File || value instanceof Blob) {
        formData.append(key, value);
      }
      return;
    }

    if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, value);
  });

  return formData;
}
