import React from 'react';
import DataTable from 'react-data-table-component';
import { CampaignTableColumns } from './TableColumns';
import { darkTableStyles } from '../ui/dataTableTheme';

export const tableStyles = darkTableStyles;

const CampaignTable = ({ nftData, type, setCurrentTab, currentTab }) => {
  const checkType = () => {
    switch (type) {
      case 'draft':
        return CampaignTableColumns({ setCurrentTab, currentTab }).draftColumns;
      case 'whitelisted':
        return CampaignTableColumns({ setCurrentTab, currentTab }).whitelistedColumns;
      case 'live':
        return CampaignTableColumns({ setCurrentTab, currentTab }).liveColumns;
      default:
        return CampaignTableColumns({ setCurrentTab, currentTab }).draftColumns;
    }
  };

  return (
    <div className="main-table-wrapper flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-slate-700/80">
      <DataTable
        columns={checkType()}
        data={nftData}
        customStyles={tableStyles}
        pagination
        paginationRowsPerPageOptions={[5, 10]}
        paginationPerPage={10}
      />
    </div>
  );
};

export default CampaignTable;
