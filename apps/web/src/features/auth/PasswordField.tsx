import { type InputHTMLAttributes, useState } from 'react';
import { FormField, Icon, IconButton } from '../../components';
import './auth.css';

export interface PasswordFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  label: string;
  error?: string | undefined;
  required?: boolean;
}

/** Prototype `pwField`: password input with a show / hide button inside it. */
export function PasswordField({ label, error, required, className, ...rest }: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  return (
    <FormField label={label} error={error} required={required}>
      {(a11y) => (
        <div className="pw-wrap">
          <input
            {...rest}
            {...a11y}
            type={shown ? 'text' : 'password'}
            // Not 64: a longer password must reach the 8–64 rule check and show its message
            // (001 AC-2.3) instead of being cut silently. 256 only bounds absurd pastes.
            maxLength={rest.maxLength ?? 256}
            required={required}
            className={['input', className].filter(Boolean).join(' ')}
          />
          <IconButton
            size="sm"
            aria-label="Hiện ký tự đã nhập"
            aria-pressed={shown}
            icon={<Icon name={shown ? 'eyeoff' : 'eye'} />}
            onClick={() => setShown((v) => !v)}
          />
        </div>
      )}
    </FormField>
  );
}
