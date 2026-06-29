import React from 'react';
import DataTable from 'react-data-table-component';
import { TableColumns } from './TableColumns';
import { darkTableStyles as tableStyles } from '../ui/dataTableTheme';

export { tableStyles };

const NFTTable = ({ nftData, type, setCurrentTab, currentTab }) => {
  return (
    <div className="flex w-full min-w-0 flex-col">
      <DataTable
        columns={TableColumns({ setCurrentTab, currentTab })}
        data={nftData}
        customStyles={tableStyles}
        pagination
        paginationRowsPerPageOptions={[10, 25, 50, 100]}
        paginationPerPage={10}
      />
    </div>
  );
};

export default NFTTable;
