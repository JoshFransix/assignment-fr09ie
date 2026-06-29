/** Shared react-data-table-component styles for dark UI */
export const darkTableStyles = {
  table: {
    style: {
      backgroundColor: 'transparent',
    },
  },
  headRow: {
    style: {
      fontSize: '14px',
      backgroundColor: '#0f172a',
      color: '#cbd5e1',
      fontWeight: '600',
      borderBottom: '1px solid #334155',
      minHeight: '48px',
    },
  },
  headCells: {
    style: {
      paddingLeft: '12px',
      paddingRight: '12px',
    },
  },
  cells: {
    style: {
      fontSize: '14px',
      fontWeight: 'normal',
      color: '#e2e8f0',
      padding: '12px',
      backgroundColor: '#1e293b',
      '& > div:first-child': {
        whiteSpace: 'unset!important',
      },
    },
  },
  rows: {
    style: {
      backgroundColor: '#1e293b',
      borderBottom: '1px solid #334155',
      minHeight: '52px',
    },
    highlightOnHoverStyle: {
      backgroundColor: '#273449',
      cursor: 'pointer',
    },
  },
  pagination: {
    style: {
      backgroundColor: '#0f172a',
      color: '#94a3b8',
      borderTop: '1px solid #334155',
      minHeight: '52px',
    },
    pageButtonsStyle: {
      fill: '#94a3b8',
      '&:disabled': {
        fill: '#475569',
      },
    },
  },
  noData: {
    style: {
      backgroundColor: '#1e293b',
      color: '#94a3b8',
      padding: '24px',
    },
  },
};

export const tableStyles = darkTableStyles;
