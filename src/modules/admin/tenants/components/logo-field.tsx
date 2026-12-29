import { Building2, Camera, X } from 'lucide-react';
import { useRef, type ChangeEvent } from 'react';
import { Avatar } from '@/shared/components/ui/avatar';
import { notify } from '@/shared/utils/notify';
import { useUploadTenantLogoMutation } from '../tenants.api';
import { LOGO_MAX_BYTES, LOGO_TYPES, TENANTS_TEXT } from '../tenants.constants';
import type { LogoFieldProps } from '../tenants.types';

const CORNER =
  'border-line text-ink absolute flex items-center justify-center rounded-full border bg-white shadow-sm hover:bg-slate-50 disabled:opacity-50';

/** Optional logo with its upload button on the corner; without a logo the initials show. */
export function LogoField({ name, value, onChange }: LogoFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [upload, { isLoading }] = useUploadTenantLogoMutation();
  const uploadLabel = value ? TENANTS_TEXT.CHANGE_LOGO : TENANTS_TEXT.UPLOAD_LOGO;

  const handleFile = async ({ target }: ChangeEvent<HTMLInputElement>) => {
    const file = target.files?.[0];
    target.value = '';
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type) || file.size > LOGO_MAX_BYTES) {
      notify.error(TENANTS_TEXT.LOGO_INVALID);
      return;
    }
    const { data, error } = await upload(file);
    if (error) notify.error(error.message);
    else onChange(data.logo_url);
  };

  return (
    <span className="relative inline-flex shrink-0">
      {value || name.trim() ? (
        <Avatar name={name} src={value} size="lg" />
      ) : (
        <span className="bg-tint text-primary flex size-10 items-center justify-center rounded-full">
          <Building2 size={18} />
        </span>
      )}
      <button
        type="button"
        title={uploadLabel}
        aria-label={uploadLabel}
        disabled={isLoading}
        onClick={() => input.current?.click()}
        className={`${CORNER} -right-1.5 -bottom-1.5 size-6`}
      >
        <Camera size={13} />
      </button>
      {value && (
        <button
          type="button"
          title={TENANTS_TEXT.REMOVE_LOGO}
          aria-label={TENANTS_TEXT.REMOVE_LOGO}
          onClick={() => onChange(null)}
          className={`${CORNER} -top-1.5 -right-1.5 size-5`}
        >
          <X size={11} />
        </button>
      )}
      <input
        ref={input}
        type="file"
        hidden
        accept={LOGO_TYPES.join(',')}
        onChange={(event) => void handleFile(event)}
      />
    </span>
  );
}
