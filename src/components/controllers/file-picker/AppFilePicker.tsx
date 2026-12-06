'use client';

import { useRef } from 'react';
import { IconUpload } from '@tabler/icons-react';
import { AppButton } from '../button';

interface Props {
  label: string;
  accept: string;
  disabled?: boolean;
  onSelect: (file: File) => void;
}

export function AppFilePicker({ label, accept, disabled, onSelect }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={input} type="file" accept={accept} disabled={disabled} hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) onSelect(file);
        }}
      />
      <AppButton type="button" variant="outline" disabled={disabled}
        onClick={() => input.current?.click()} leftSection={<IconUpload size={18} />}>
        {label}
      </AppButton>
    </>
  );
}
