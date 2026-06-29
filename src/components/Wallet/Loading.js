import React from 'react';

export const Loading = ({ loading, token }) => {
  if (loading * 1 <= 0) {
    return null;
  }

  return (
    <div className="absolute z-[99999] flex h-full w-full items-center">
      <div
        className="absolute z-[1] h-full w-full bg-[#90498d] transition-all duration-1000 ease-in-out"
        style={{ opacity: loading }}
      />
      <div className="relative z-[2] flex w-3/4 items-center justify-center gap-5 font-poppins text-white">
        <div
          className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white border-t-transparent"
          aria-hidden="true"
        />

        <div className="loading-text">
          <p>Acquiring your datas from the Blockchain... standby</p>
          <p>
            <small>{token}</small>
          </p>
        </div>
      </div>
    </div>
  );
};
