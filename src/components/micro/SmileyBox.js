import React, { forwardRef } from 'react';
import smileys from '../../static/smiley.json';

const SmileyBox = forwardRef((props, ref) => {
  const { setInput } = props;

  const inputHandler = (smiley) => {
    setInput((prev) => prev + smiley);
  };

  return (
    <div
      ref={ref}
      className="absolute right-2.5 top-[calc(-100%-35px)] flex gap-2.5 rounded-lg rounded-br-none bg-[#f4f3f8] p-4"
    >
      {smileys.map((item, i) => (
        <button
          type="button"
          key={i + 1}
          className="border-none bg-transparent p-0"
          onClick={() => inputHandler(item)}
        >
          {item}
        </button>
      ))}
    </div>
  );
});

export default SmileyBox;
