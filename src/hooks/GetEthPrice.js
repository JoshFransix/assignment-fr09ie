import { useEffect, useState } from 'react';
import { getEthPriceNow } from '../helpers/getCryptoPrice';

export const useCurrentEthPrice = () => {
  const [usdPrice, setUsdPrice] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getEthPriceNow()
      .then((data) => {
        if (!cancelled) {
          setUsdPrice(Object.values(data)[0] ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUsdPrice(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return usdPrice;
};
