import React, { useRef, useState } from 'react';
import { Field } from 'formik';
import DatePicker from 'react-datepicker';

import { PlusIcon, XIconLight } from '../../assets/icons';
import { Label, FormError, inputClassName } from '../ui';
import { cn } from '../ui/cn';

export const Input = ({
  type,
  fieldName,
  label,
  required,
  value,
  errors = {},
  touched,
  className,
  ...rest
}) => (
  <div className={cn('flex h-full flex-col flex-wrap', className)}>
    <Label htmlFor={fieldName} required={required}>
      {label}
    </Label>
    <Field type="text" id={fieldName} name={fieldName} className={inputClassName} {...rest} />
    {Object.keys(errors).length > 0 && value === '' && errors[fieldName] && (
      <FormError>{errors[fieldName]}</FormError>
    )}
  </div>
);

export const FileInput = ({
  fieldName,
  label,
  required,
  buttonText,
  errors = {},
  file,
  helpText = null,
  variant = 'primary',
  ...rest
}) => {
  const fileInput = useRef(null);
  const buttonVariantClass =
    variant === 'dark'
      ? 'bg-button-text hover:bg-primary'
      : 'bg-primary hover:bg-button-text';

  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <Label required={required}>{label}</Label>
      <button
        onClick={(e) => {
          e.preventDefault();
          fileInput.current.click();
        }}
        type="button"
        className={cn(
          'flex w-full min-w-0 items-start gap-3 rounded-xl border-none px-4 py-3.5 text-left text-sm font-medium leading-snug text-white shadow-sm transition-all duration-200 hover:shadow-md sm:items-center',
          buttonVariantClass
        )}
      >
        <PlusIcon className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
        <span className="min-w-0 flex-1 break-words">
          {file ? file.name : rest.edit ? rest.edit : buttonText}
        </span>
      </button>
      <input ref={fileInput} hidden type="file" id={fieldName} name={fieldName} {...rest} />
      {helpText && <p className="text-sm leading-relaxed text-button-text">{helpText}</p>}
      {!file && Object.keys(errors).length > 0 && errors[fieldName] && (
        <FormError>{errors[fieldName]}</FormError>
      )}
    </div>
  );
};

export const TextField = ({ fieldName, label, required, value, errors = {}, ...rest }) => (
  <div className="flex h-full flex-col flex-wrap">
    <Label htmlFor={fieldName} required={required}>
      {label}
    </Label>
    <Field as="textarea" id={fieldName} name={fieldName} className={cn(inputClassName, 'min-h-[160px] resize-none pt-[15px]')} {...rest} />
    {Object.keys(errors).length > 0 && value === '' && errors[fieldName] && (
      <FormError>{errors[fieldName]}</FormError>
    )}
  </div>
);

export const Checkbox = ({ fieldName, label, required, ...rest }) => (
  <div className="mr-4 h-[25px]">
    <Field id={fieldName} type="checkbox" name={fieldName} className="peer hidden" {...rest} />
    <label
      htmlFor={fieldName}
      className="relative flex cursor-pointer items-center gap-2 text-sm text-slate-300 peer-checked:after:absolute peer-checked:after:left-0.5 peer-checked:after:top-1 peer-checked:after:block peer-checked:after:h-3 peer-checked:after:w-3 peer-checked:after:rounded-sm peer-checked:after:bg-primary before:mr-1 before:inline-block before:h-4 before:w-4 before:cursor-pointer before:rounded-md before:border-2 before:border-slate-600 before:bg-slate-900 before:align-middle before:transition-colors peer-checked:before:border-primary"
    >
      {label}
      {required && <span className="ml-1.5 text-sm text-[#eb0000]">*</span>}
    </label>
  </div>
);

export const Dropdown = ({
  name,
  label,
  options,
  fieldName,
  required,
  setOption,
  errors = {},
  value,
  defaultValue,
  property,
  touched,
  menuId,
  activeMenuId,
  setActiveMenuId,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const isCoordinated = menuId != null && setActiveMenuId != null;
  const open = isCoordinated ? activeMenuId === menuId : internalOpen;

  const setOpen = (nextOpen) => {
    if (isCoordinated) {
      setActiveMenuId(nextOpen ? menuId : null);
      return;
    }
    setInternalOpen(nextOpen);
  };

  const toggleOpen = () => setOpen(!open);
  const selectedOption =
    options && options.length
      ? property
        ? options.find((_option) => _option._id === value)
        : options.find((_option) => _option === value)
      : null;

  const displayValue = value === null
    ? defaultValue
    : value
      ? property
        ? selectedOption
          ? selectedOption[property]
          : label
        : selectedOption || label
      : label;

  return (
    <div className="relative w-full">
      <button
        type="button"
        className="mb-2 flex w-full flex-col items-start gap-2 text-left"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={toggleOpen}
      >
        <span className="font-arial text-xl text-button-text">
          {label}
          {required && <span className="ml-1.5 text-sm text-[#eb0000]">*</span>}
        </span>
        <span
          className={cn(
            'form-select relative flex min-w-[300px] w-full items-center px-5 py-[17px] text-base',
            value && 'pr-14'
          )}
        >
          <span className="min-w-0 flex-1 truncate">{displayValue}</span>
          {value && (
            <button
              type="button"
              className="absolute right-9 top-1/2 flex -translate-y-1/2 items-center border-none bg-transparent p-0.5 text-slate-400 transition hover:text-white"
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                setOption(null);
              }}
            >
              <XIconLight className="h-[18px] w-[18px]" />
            </button>
          )}
        </span>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={typeof label === 'string' ? label : 'Options'}
          className="absolute top-[calc(100%-8px)] z-[999] max-h-[360px] w-full overflow-y-auto rounded-xl border border-slate-600 bg-slate-900 py-2 shadow-card"
        >
          {options && options.length ? (
            options.map((item) => {
              const id = property ? item._id : item;
              const isSelected = id === value;
              if (isSelected) return null;
              return (
                <li
                  key={id}
                  role="option"
                  aria-selected="false"
                  className="cursor-pointer px-5 py-3 text-slate-200 hover:bg-slate-800"
                  onClick={() => {
                    setOption(id);
                    setOpen(false);
                  }}
                >
                  {property ? item[property] : item}
                </li>
              );
            })
          ) : (
            <li className="cursor-not-allowed px-5 py-3 text-red-600">
              Please create NFT to create new campaign
            </li>
          )}
        </ul>
      )}
      {Object.keys(errors).length > 0 && value === '' && errors[fieldName] && (
        <FormError>{errors[fieldName]}</FormError>
      )}
    </div>
  );
};

export const CampaignDropdown = ({ label, options, required, setOption, value, ...rest }) => {
  const [selectedOption, setSelectedOption] = useState(value);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative w-full">
      <button type="button" className="w-full text-left" onClick={() => setOpen((o) => !o)}>
        {rest.labelActive ? label : ''}
        <span
          className={cn(
            'form-select relative flex min-w-[300px] items-center px-5 py-[17px]',
            selectedOption && 'pr-14'
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            {selectedOption ? options?.[0]?.name : label}
          </span>
          {selectedOption && (
            <button
              type="button"
              className="absolute right-9 top-1/2 flex -translate-y-1/2 items-center border-none bg-transparent p-0.5 text-slate-400 transition hover:text-white"
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                setOption('');
                setSelectedOption('');
              }}
            >
              <XIconLight />
            </button>
          )}
        </span>
      </button>
      {open && (
        <ul className="absolute z-[999] w-full overflow-y-auto rounded-xl border border-slate-600 bg-slate-900 py-2 shadow-card">
          {options?.map((item, index) => {
            if (item._id === value) return null;
            return (
              <li
                key={index + 1}
                className="cursor-pointer px-5 py-3 text-slate-200 hover:bg-slate-800"
                onClick={() => {
                  setOption(item._id);
                  setSelectedOption(item.name);
                  setOpen(false);
                }}
              >
                {item.name}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const DragNDrop = () => null;

export const KeywordsInput = ({ setState, state }) => {
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  const addChip = (raw) => {
    const val = String(raw || '')
      .trim()
      .replaceAll(/[^a-z]/gi, '');
    if (!val) return;
    setState((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setDraft('');
  };

  const removeChip = (index) => {
    setState((prev) => prev.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addChip(draft);
    } else if (e.key === 'Backspace' && !draft && state.length > 0) {
      removeChip(state.length - 1);
    }
  };

  return (
    <div
      role="group"
      aria-label="Campaign keywords"
      className={cn(
        'flex min-h-12 w-full flex-wrap items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/80 px-3 py-2',
        'shadow-sm transition-all duration-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30'
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {state.map((chip, index) => (
        <span
          key={`${chip}-${index}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-700 px-2.5 py-1 text-sm font-medium text-slate-100"
        >
          {chip}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeChip(index);
            }}
            className="inline-flex border-none bg-transparent p-0 text-slate-400 transition hover:text-white"
            aria-label={`Remove ${chip}`}
          >
            <XIconLight className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        id="keywords"
        name="keywords"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addChip(draft)}
        placeholder={state.length === 0 ? 'Type keyword, press Enter' : 'Add another…'}
        className="min-w-[8rem] flex-1 border-none bg-transparent px-1 py-1 text-sm text-slate-100 outline-none placeholder:text-slate-500"
      />
    </div>
  );
};

const datePickerPopperProps = {
  calendarClassName: 'blaiexs-datepicker',
  popperClassName: 'blaiexs-datepicker-popper',
  wrapperClassName: 'w-full',
};

/** Date-only picker (same dark calendar chrome as DateTimePicker) */
export const DatePickerField = ({
  setDate,
  date,
  inputClassName: inputClass = inputClassName,
  className,
  ...rest
}) => (
  <div className="w-full">
    <DatePicker
      selected={date}
      onChange={(d) => setDate(d)}
      dateFormat="MM-dd-yyyy"
      className={cn(inputClass, className)}
      {...datePickerPopperProps}
      {...rest}
    />
  </div>
);

export const DateTimePicker = ({
  setDate,
  date,
  inputClassName: inputClass = inputClassName,
  className,
  ...rest
}) => (
  <div className="w-full">
    <DatePicker
      selected={date}
      onChange={(d) => setDate(d)}
      timeInputLabel="Time:"
      dateFormat="MM-dd-yyyy h:mm aa"
      showTimeInput
      className={cn(inputClass, className)}
      {...datePickerPopperProps}
      {...rest}
    />
  </div>
);
