import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface PageCTAProps {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryTo?: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

export const PageCTA: React.FC<PageCTAProps> = ({
  title,
  description,
  primaryLabel = 'Start Free 14-Day Trial',
  primaryTo = '/signup',
  secondaryLabel = 'Book A Demo',
  secondaryTo = '/contact',
}) => {
  return (
    <section className="py-12 px-6 max-w-5xl mx-auto">
      <div className="mockup-dark rounded-2xl bg-[#0E0B3D] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">{title}</h2>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to={primaryTo} className="btn-premium-cta px-6 py-3 text-sm inline-flex items-center gap-2">
            {primaryLabel} <ArrowRight size={15} />
          </Link>
          <Link
            to={secondaryTo}
            className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PageCTA;
