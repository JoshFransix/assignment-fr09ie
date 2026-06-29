import React from 'react';
import DataTable from 'react-data-table-component';

import DashContent from '../../../components/micro/DashContent';
import { getAllLeads } from '../../../api';
import { darkTableStyles as tableStyles } from '../../../components/ui/dataTableTheme';
import { LeadView } from './components/LeadView';

import NoImage from '../../../assets/img/no-image.png';

export const AdminLeadsPage = () => {
  const [data, setData] = React.useState([]);
  const [viewData, setViewData] = React.useState(null);

  const sortedData = React.useMemo(
    () => [...data].sort((a, b) => new Date(b?.created_at) - new Date(a?.created_at)),
    [data]
  );

  React.useEffect(() => {
    getAllLeads()
      .then(({ leads }) => setData(leads))
      .catch((err) => console.error(err?.message || err));
  }, []);

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      {viewData ? (
        <LeadView data={viewData} closeView={() => setViewData(null)} />
      ) : (
        <DashContent>
          <div className="dash-content-panel">
            <div className="dash-content-inner">
              <div className="max-w-full overflow-x-auto">
                {data.length > 0 ? (
                  <div className="flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/90 shadow-card">
                    <DataTable
                      columns={[
                        {
                          name: 'First Name',
                          selector: (row) => row?.first_name || 'N/A',
                        },
                        {
                          name: 'Last Name',
                          selector: (row) => row?.last_name || 'N/A',
                        },
                        {
                          name: 'Email',
                          selector: (row) => row?.email || 'N/A',
                        },
                        {
                          name: 'Phone Number',
                          selector: (row) => row?.phone || 'N/A',
                        },
                        {
                          name: 'Acquired NFT?',
                          selector: (row) => (row?.nfts?.length > 0 ? 'Yes' : 'No'),
                        },
                        {
                          name: 'Avatar',
                          selector: (row) => (
                            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded">
                              {row?.image ? (
                                <img
                                  className="h-full w-full object-cover"
                                  src={`${process.env.REACT_APP_API}/uploads/${row?.image}`}
                                  alt={row?.username}
                                />
                              ) : (
                                <img className="h-full w-full object-cover" src={NoImage} alt={row?.nft?.name} />
                              )}
                            </div>
                          ),
                        },
                      ]}
                      data={sortedData}
                      customStyles={tableStyles}
                      onRowClicked={(row) => setViewData(row)}
                      pagination
                      paginationRowsPerPageOptions={[10, 25, 50, 100]}
                      paginationPerPage={10}
                    />
                  </div>
                ) : (
                  `Database is empty! All good!`
                )}
              </div>
            </div>
          </div>
        </DashContent>
      )}
    </main>
  );
};
