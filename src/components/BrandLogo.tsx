import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, showTagline = false }) => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Geometric Taskly logo combining a structured task card square and checkmark */}
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2563EB] shadow-sm">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4.5"
            stroke="#FFFFFF"
            strokeOpacity="0.4"
            strokeWidth="1.75"
          />
          <path
            d="M7.5 12.4L10.6 15.5L16.8 8.8"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-[17px] font-semibold tracking-tight text-[var(--text-primary)]">
            Taskly
          </span>
          {showTagline && (
            <span className="mt-0.5 text-[11px] font-medium text-[var(--text-muted)]">
              Plan Better. Work Smarter.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
