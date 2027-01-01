import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, X } from 'lucide-react';

interface Props {
  feature: string;
  onClose?: () => void;
}

/**
 * Shown over a feature the current plan does not include. It says which plan
 * opens it and goes straight there, rather than selling the feature back to
 * someone who already tried to use it.
 */
const UpgradeOverlay: React.FC<Props> = ({ feature, onClose }) => {
  const navigate = useNavigate();

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center rounded-[inherit] bg-porcelain/85 p-4 backdrop-blur-[3px]">
      <div className="surface-lifted relative max-w-sm border-hairline-strong p-6 text-center ui-pop">
        {onClose && (
          <button onClick={onClose} className="btn btn-ghost btn-icon btn-sm absolute right-2 top-2" aria-label="Close">
            <X size={16} />
          </button>
        )}

        <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0A0A0A] text-[#FDE351] dark:bg-[#FDE351] dark:text-[#0A0A0A]">
          <Lock size={17} />
        </span>

        <h3 className="font-display text-[17px] font-bold text-ink">{feature} is on the Pro plan</h3>
        <p className="mx-auto mt-1.5 max-w-[34ch] text-[14px] leading-relaxed text-ink-soft">
          Your current plan does not include it. Compare the plans to see what changes.
        </p>

        <button onClick={() => navigate('/billing')} className="btn btn-primary mx-auto mt-5">
          See plans
        </button>
      </div>
    </div>
  );
};

export default UpgradeOverlay;
