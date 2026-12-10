import type { FC } from 'react';

interface BrandLogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const BrandLogo: FC<BrandLogoProps> = ({ compact = false, onClick }) => {
  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200/90 shadow-xs">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.25" stroke="#4285F4" strokeWidth="2.3" />
          <path
            d="M15.2 15.2L20 20"
            stroke="#4285F4"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="10.5" cy="10.5" r="2.1" fill="#FBBC05" />
          <circle cx="19" cy="5.5" r="1.75" fill="#34A853" />
          <circle cx="5.5" cy="18.5" r="1.5" fill="#EA4335" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col text-left leading-none whitespace-nowrap">
          <span className="text-[15px] font-semibold tracking-tight text-slate-900">
            The Lost &amp; Found Detective
          </span>
          <span className="mt-0.5 hidden sm:block text-[11px] font-medium text-slate-500">
            Community Item Recovery
          </span>
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] cursor-pointer"
        aria-label="Go to The Lost and Found Detective home"
      >
        {content}
      </button>
    );
  }

  return content;
};
