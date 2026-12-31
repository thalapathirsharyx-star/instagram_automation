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
      <section className="pt-16 pb-10 md:pt-24 px-6 text-center max-w-4xl mx-auto">
        <Reveal immediate y={8} className="mb-4">
          <span className="lp-eyebrow">ROI Calculator</span>
        </Reveal>
        <RevealText as="h1" immediate delay={0.08} className="text-[36px] sm:text-[48px] font-bold tracking-tight mb-4">
          Estimate your recovered DM revenue
        </RevealText>
        <Reveal as="p" immediate delay={0.18} className="text-base sm:text-lg text-[#535479] max-w-2xl mx-auto">
          Adjust your monthly DM volume, conversion rate, customer value, and recovery assumption below.
        </Reveal>
      </section>

      <section className="pb-16 px-6">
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
