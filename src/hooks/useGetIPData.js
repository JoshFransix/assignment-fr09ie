import React from 'react';

const apiKey = process.env.REACT_APP_IPDATA_APIKEY;

export const useGetIPData = (ip) => {
  const [data, setData] = React.useState({});

  React.useEffect(() => {
    if (!apiKey) {
      return;
    }

    const url = ip
      ? `https://api.ipdata.co/${ip}?api-key=${apiKey}`
      : `https://api.ipdata.co?api-key=${apiKey}`;

    let cancelled = false;

    fetch(url)
      .then(async (response) => response.json())
      .then((json) => {
        if (!cancelled) {
          setData(json);
        }
      })
      .catch((error) => console.error(error));

    return () => {
      cancelled = true;
    };
  }, [ip]);

  return data;
};
