import React from 'react';
import DataTable from 'react-data-table-component';
import { TableColumnsLiveDraft } from './TableColumnsLiveDraft';
import { darkTableStyles as tableStyles } from '../ui/dataTableTheme';

export { tableStyles };

const NFTTableLiveDraft = ({ nftData, type, setCurrentTab, currentTab }) => {
  return (
    <div className="flex w-full min-w-0 flex-col">
      <DataTable
        columns={TableColumnsLiveDraft({ setCurrentTab, currentTab })}
        data={nftData}
        customStyles={tableStyles}
        pagination
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        paginationPerPage={10}
      />
    </div>
  );
};

export default NFTTableLiveDraft;
