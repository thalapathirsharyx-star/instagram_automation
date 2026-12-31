import React from 'react';
import MarketingLayout from '../components/MarketingLayout';
import { ROICalculator } from './landing/ROICalculatorSection';
import PageCTA from '../components/PageCTA';
import { Reveal, RevealText } from '../components/motion/Reveal';

const ROICalculatorPage: React.FC = () => {
  return (
    <MarketingLayout
      title="ROI Calculator — Flazly"
      description="Estimate how many Instagram leads and conversions you can recover with faster automated replies."
    >
      <section className="pt-8 pb-8 md:pt-12 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="fz-hero-slab px-6 py-10 sm:px-10 text-center">
          <Reveal immediate y={8} className="mb-3">
            <span className="lp-eyebrow">ROI Calculator</span>
          </Reveal>
          <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight text-[#0A0A0A] mb-4 leading-[1.06]">
            Estimate your recovered <span className="fz-sticker">DM revenue</span>
          </RevealText>
          <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#57564F] max-w-2xl mx-auto">
            Adjust your monthly DM volume, conversion rate, customer value, and recovery assumption below.
          </Reveal>
        </div>
      </section>

      <section className="pb-16 px-4 sm:px-6">
        <ROICalculator />
      </section>

      <PageCTA
        title="Turn those missed DMs into pipeline"
        description="Connect your Instagram Professional account and test your first automated workflow for free."
      />
    </MarketingLayout>
  );
};

export default ROICalculatorPage;
