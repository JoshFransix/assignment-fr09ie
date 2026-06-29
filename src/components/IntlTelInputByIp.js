import IntlTelInput from 'react-intl-tel-input';
import { useGetIPData } from '../hooks/useGetIPData';
import { authInput } from './ui/theme';
import { cn } from './ui/cn';

export const IntlTelInputByIp = ({ containerClassName, inputClassName, telInputProps, ...intlInputProps }) => {
  const getIPData = useGetIPData();

  return (
    <IntlTelInput
      containerClassName={cn('intl-tel-input w-full', containerClassName)}
      inputClassName={cn(authInput, inputClassName)}
      defaultCountry={getIPData?.country_code?.toLowerCase()}
      telInputProps={{ maxLength: 11, ...telInputProps }}
      {...intlInputProps}
    />
  );
};
