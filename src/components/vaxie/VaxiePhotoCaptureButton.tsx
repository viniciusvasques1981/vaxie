import React, { useRef, useState } from 'react';
import { Camera } from '@phosphor-icons/react';

export interface VaxiePhotoCaptureButtonProps {
  label?: string;
  onFileSelected?: (file: File | null) => void;
}

export const VaxiePhotoCaptureButton: React.FC<VaxiePhotoCaptureButtonProps> = ({
  label = 'Photo',
  onFileSelected,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setFileName(file ? file.name : null);
          onFileSelected?.(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        style={{
          width: '100%',
          minHeight: 'var(--vaxie-input-height)',
          borderRadius: 999,
          border: '1px dashed var(--vaxie-teal-400)',
          background: '#FFFFFF',
          color: '#334141',
          fontFamily: 'var(--font-sans)',
          fontSize: 14,
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          cursor: 'pointer',
          padding: '0 18px',
        }}
      >
        <Camera size={20} weight="regular" />
        <span>{fileName ? fileName : label}</span>
      </button>
    </div>
  );
};
