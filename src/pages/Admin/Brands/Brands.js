import React from 'react';
import DataTable from 'react-data-table-component';

import DashContent from '../../../components/micro/DashContent';
import { getAllUsers } from '../../../api';
import { darkTableStyles as tableStyles } from '../../../components/ui/dataTableTheme';
import { BrandView } from './components/BrandView';

export const AdminBrandsPage = () => {
  const [data, setData] = React.useState([]);
  const [viewData, setViewData] = React.useState(null);

  const sortedData = React.useMemo(
    () => [...data].sort((a, b) => new Date(b?.created_at) - new Date(a?.created_at)),
    [data]
  );

  React.useEffect(() => {
    getAllUsers()
      .then(({ users }) => setData(users))
      .catch((err) => console.error(err?.message || err));
  }, []);

  return (
    <main className="min-h-[calc(100vh-185.66px)]">
      {viewData ? (
        <BrandView data={viewData} closeView={() => setViewData(null)} backLabel="Brands" />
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
                  <p className="rounded-xl border border-dashed border-slate-600 bg-slate-900/50 p-12 text-center text-slate-400">
                    Database is empty! All good!
                  </p>
                )}
              </div>
            </div>
          </div>
        </DashContent>
      )}
    </main>
  );
};
