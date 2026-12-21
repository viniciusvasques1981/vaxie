import React, { useRef, useState } from 'react';
import { Camera } from '@phosphor-icons/react';
import { Button } from '../../ds';
import { useVaxie } from '../../state/vaxieStore';

export interface VaxiePhotoCaptureButtonProps {
  label?: string;
  disabled?: boolean;
  onFileSelected?: (file: File | null) => void;
}

export const VaxiePhotoCaptureButton: React.FC<VaxiePhotoCaptureButtonProps> = ({
  label,
  disabled,
  onFileSelected,
}) => {
  const { t } = useVaxie();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setFileName(file ? file.name : null);
          onFileSelected?.(file);
        }}
      />
      <Button
        variant="outline"
        className="is-block"
        disabled={disabled}
        icon={<Camera size={20} />}
        iconPosition="start"
        onClick={() => inputRef.current?.click()}
      >
        {fileName ?? label ?? t('Foto')}
      </Button>
    </>
  );
};
