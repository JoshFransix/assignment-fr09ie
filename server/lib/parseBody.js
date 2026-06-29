/** Coerce multipart string fields into useful types */
function parseBodyFields(body = {}) {
  const parsed = { ...body };

  Object.keys(parsed).forEach((key) => {
    const value = parsed[key];
    if (value === 'true') parsed[key] = true;
    else if (value === 'false') parsed[key] = false;
    else if (value === 'null') parsed[key] = null;
    else if (value === '' || value === undefined) {
      // keep as-is
    } else if (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value)) {
      const num = Number(value);
      if (!Number.isNaN(num)) parsed[key] = num;
    }
  });

  return parsed;
}

module.exports = { parseBodyFields };
