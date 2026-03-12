import React, { useRef } from 'react';
import { Pressable, TextInputProps, TextInput as Input } from 'react-native';
import { FieldError } from 'react-hook-form';

import useToggle from 'hooks/useToggle';
import Caption from 'components/typography/caption';
import EditIcon from 'assets/svgs/edit.svg';

interface Props extends TextInputProps {
  error: FieldError | undefined;
  startIcon?: React.ReactNode;
  value: string;
}

function NicknameInput({ error, className, value = '', ...rest }: Props) {
  const ref = useRef<Input>(null);
  const [focused, toggleFocused] = useToggle(false);

  function handleFocus() {
    ref.current?.focus();
  }

  return (
    <>
      <Pressable
        onPress={handleFocus}
        hitSlop={20}
        className={`
          flex-row items-center justify-center w-[200px] border border-brdr-primary-lm h-12 rounded-2xl mb-3 px-3
          ${focused && 'border-red'}
        `}>
        <Input
          ref={ref}
          value={value}
          maxLength={20}
          onBlur={toggleFocused}
          onFocus={toggleFocused}
          className={`
            h-full w-auto text-base leading-5 text-txt-dm-primary font-int-medium mr-3
            ${className}
          `}
          {...rest}
        />
        <EditIcon width={12} height={12} color="#CDD0DB" />
      </Pressable>
      {error && <Caption className="mb-2 text-red">{error.message}</Caption>}
    </>
  );
}

export default NicknameInput;
