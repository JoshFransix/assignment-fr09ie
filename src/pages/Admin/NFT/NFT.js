import React from 'react';
import { useDispatch } from 'react-redux';

import DashContent from '../../../components/micro/DashContent';
import { ApiAxios } from '../../../api/Api';
import { getInitialCounts } from '../../../store/dashboardSlice';
import SuperAdminTable from '../../../components/NFTTable/SuperAdminTable';

export const AdminNFTPage = () => {
  const dispatch = useDispatch();
  const [data, setData] = React.useState([]);

  React.useEffect(() => {
    dispatch(getInitialCounts({}));
    ApiAxios.get('/nfts')
      .then((res) => {
        const nfts = (res.data?.nfts || []).filter((nft) =>
          ['ready', 'live'].includes(nft.status)
        );
        setData(nfts);
      })
      .catch(console.error);
  }, [dispatch]);

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      <DashContent>
        <div className="dash-content-panel">
          <div className="dash-content-inner">
            <h2 className="mb-6 text-2xl font-semibold text-slate-100">Brand NFTs (ready & live)</h2>
            <div className="max-w-full overflow-x-auto">
              {data?.length > 0 ? (
                <SuperAdminTable nfts={data} />
              ) : (
                <p className="rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-12 text-center text-slate-400">
                  No ready or live NFTs listed
                </p>
              )}
            </div>
          </div>
        </div>
      </DashContent>
    </main>
  );
};
