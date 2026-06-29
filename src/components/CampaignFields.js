import React, { useState } from 'react';

import { XIcon } from '../assets/icons';
import { cn } from './ui/cn';

const fieldTypeLabel = (type) => {
  switch (type) {
    case 'email':
      return 'Email';
    case 'password':
      return 'Password';
    case 'phone':
      return 'Phone';
    case 'number':
      return 'Number';
    case 'select':
      return 'Dropdown';
    default:
      return 'Short text';
  }
};

const CampaignFields = ({
  fields,
  fieldsChangeHandler,
  removeField,
  fieldsErrors,
  setField,
}) => {
  const [dragged, setDragged] = useState(false);

  const getFieldError = (id) => fieldsErrors && fieldsErrors.filter((field) => field._id === id)[0];

  const handleDragStart = (event, index) => {
    setDragged(true);
    event.dataTransfer.setData('index', index);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleDrop = (event, index) => {
    const draggedIndex = event.dataTransfer.getData('index');
    const newItems = [...fields];
    const draggedItem = newItems[draggedIndex];
    newItems.splice(draggedIndex, 1);
    newItems.splice(index, 0, draggedItem);
    const itemsWithOrder = newItems.map((objet, orderIndex) => ({ ...objet, order: orderIndex }));
    if (setField) {
      setField(itemsWithOrder);
    }
    setDragged(false);
  };

  return fields.sort((a, b) => a.order - b.order).map((field, index) => {
    const isLocked = field.categoryLabel === 'forceRequired';
    const error = getFieldError(field._id);

    return (
      <div
        key={field._id}
        className={cn('relative flex w-full flex-col gap-2', dragged && 'cursor-grabbing')}
        draggable
        onDragStart={(event) => handleDragStart(event, index)}
        onDragOver={handleDragOver}
        onDrop={(event) => handleDrop(event, index)}
      >
        <div className="mr-4 flex h-[25px] items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300" htmlFor={`req-${field._id}`}>
            {!isLocked && (
              <input
                onChange={() => fieldsChangeHandler(field._id, { required: !field.required })}
                type="checkbox"
                id={`req-${field._id}`}
                checked={field.required}
                className="rounded border-slate-500"
              />
            )}
            {isLocked ? 'Always required' : 'Required on registration form'}
          </label>
          {!isLocked && (
            <button
              type="button"
              onClick={() => removeField(field._id)}
              className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-full border-2 border-button-text bg-transparent p-0"
              aria-label={`Remove ${field.question}`}
            >
              <XIcon />
            </button>
          )}
        </div>

        <div
          className={cn(
            'flex items-center justify-between rounded-xl border border-slate-600 bg-slate-800/70 px-4 py-3',
            'select-none'
          )}
          title="Drag to reorder. Consumers will fill this in on your campaign page."
        >
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-100">{field.question}</p>
            <p className="mt-0.5 text-xs text-slate-500">{fieldTypeLabel(field.type)}</p>
          </div>
          <span className="ml-3 shrink-0 text-xs text-slate-500" aria-hidden="true">
            ⋮⋮
          </span>
        </div>

        {error ? (
          <p className="mt-[5px] flex items-center gap-[5px] text-xs text-[#eb0000]">
            Please enter a valid field name
          </p>
        ) : null}
      </div>
    );
  });
};

export default CampaignFields;
