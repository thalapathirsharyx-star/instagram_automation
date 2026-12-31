import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import AnimatedIcon from '../../components/AnimatedIcon';
import { Reveal, RevealText } from '../../components/motion/Reveal';

export const ROICalculator: React.FC = () => {
  const [dms, setDms] = useState(2500);
  const [conversionRate, setConversionRate] = useState(5);
  const [dealValue, setDealValue] = useState(2500);
  const [recoveryRate, setRecoveryRate] = useState(45);

  const capturedDMs = dms * (recoveryRate / 100);
  const qualifiedLeads = capturedDMs * (conversionRate / 100);
  const monthlyRevenue = qualifiedLeads * dealValue;
  const annualRevenue = monthlyRevenue * 12;

  return (
    <div className="w-full grid lg:grid-cols-2 gap-6 items-stretch max-w-6xl mx-auto text-left">
      {/* Warm Cream Input Sliders Bento */}
      <div className="rounded-[28px] bg-white border border-[#E4DFD3] shadow-xs p-7 sm:p-8 flex flex-col justify-between">
        <div className="mb-6">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#57564F]">
            Interactive Model
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-[#0A0A0A] mt-2 mb-2">
            Adjust Your Metrics
          </h2>
          <p className="text-xs text-[#57564F] leading-relaxed font-medium">
            Fine-tune the parameters below to calculate how much revenue you stand to recover by deploying Flazly AI automations.
          </p>
        </div>

        <div className="space-y-7">
          {/* Slider 1 */}
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-[#0A0A0A]">Monthly Instagram DMs</span>
              <span className="bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] px-2.5 py-0.5 rounded-full tabular-nums font-bold text-xs">
                {dms.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="20000"
              step="500"
              value={dms}
              aria-label="Monthly Instagram DMs"
              onChange={(e) => setDms(Number(e.target.value))}
              className="w-full h-2 bg-[#ECE8DE] rounded-lg appearance-none cursor-pointer accent-[#0A0A0A]"
            />
            <div className="flex justify-between font-mono text-[10px] text-[#57564F] tabular-nums">
              <span>500</span>
              <span>20,000+</span>
            </div>
          </div>

          {/* Slider 2 */}
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-[#0A0A0A]">Current Conversion Rate</span>
              <span className="bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] px-2.5 py-0.5 rounded-full tabular-nums font-bold text-xs">
                {conversionRate}%
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="25"
              step="1"
              value={conversionRate}
              aria-label="Current Conversion Rate"
              onChange={(e) => setConversionRate(Number(e.target.value))}
              className="w-full h-2 bg-[#ECE8DE] rounded-lg appearance-none cursor-pointer accent-[#0A0A0A]"
            />
            <div className="flex justify-between font-mono text-[10px] text-[#57564F] tabular-nums">
              <span>1%</span>
              <span>25%</span>
            </div>
          </div>

          {/* Slider 3 */}
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-[#0A0A0A]">Average Customer Value (LTV)</span>
              <span className="bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] px-2.5 py-0.5 rounded-full tabular-nums font-bold text-xs">
                ₹{dealValue.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="25000"
              step="500"
              value={dealValue}
              aria-label="Average Customer Value"
              onChange={(e) => setDealValue(Number(e.target.value))}
              className="w-full h-2 bg-[#ECE8DE] rounded-lg appearance-none cursor-pointer accent-[#0A0A0A]"
            />
            <div className="flex justify-between font-mono text-[10px] text-[#57564F] tabular-nums">
              <span>₹500</span>
              <span>₹25,000</span>
            </div>
          </div>

          {/* Slider 4 */}
          <div className="flex flex-col gap-2.5">
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-[#0A0A0A]">Assumed DM Recovery Rate</span>
              <span className="bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] px-2.5 py-0.5 rounded-full tabular-nums font-bold text-xs">
                {recoveryRate}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              step="5"
              value={recoveryRate}
              aria-label="Assumed DM Recovery Rate"
              onChange={(e) => setRecoveryRate(Number(e.target.value))}
              className="w-full h-2 bg-[#ECE8DE] rounded-lg appearance-none cursor-pointer accent-[#0A0A0A]"
            />
            <div className="flex justify-between font-mono text-[10px] text-[#57564F] tabular-nums">
              <span>10%</span>
              <span>80%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dark #0A0A0A Output Panel */}
      <div className="mockup-dark fz-dark-grid relative rounded-[28px] bg-[#0A0A0A] text-white border border-white/10 shadow-2xl p-8 md:p-10 flex flex-col justify-between overflow-hidden text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none -top-20 left-1/2 -translate-x-1/2 w-[420px] h-[220px] rounded-full blur-3xl bg-[#FDE351]/18 absolute"
        />

        <div className="relative z-10">
          <span className="font-mono text-[10.5px] font-bold text-[#FDE351] uppercase tracking-widest">
            Recovered Lost Conversions
          </span>
          <motion.div
            key={Math.round(monthlyRevenue)}
            initial={{ scale: 0.96, opacity: 0.85 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="text-5xl md:text-6xl font-bold mt-4 mb-2 tracking-tight text-white tabular-nums"
          >
            ₹{Math.round(monthlyRevenue).toLocaleString('en-IN')}
          </motion.div>
          <span className="text-xs font-semibold text-white/65">Estimated Recovered Revenue / Month</span>
        </div>

        <div className="h-px bg-white/10 my-6 relative z-10" />

        <div className="grid grid-cols-2 gap-4 text-left relative z-10">
          <div className="bg-white/6 p-4 rounded-2xl border border-white/10">
            <span className="font-mono text-[9.5px] text-white/60 uppercase tracking-wider block mb-1">
              Additional Leads
            </span>
            <span className="text-lg font-bold text-white tabular-nums">
              {Math.round(qualifiedLeads).toLocaleString()} /mo
            </span>
          </div>
          <div className="bg-white/6 p-4 rounded-2xl border border-white/10">
            <span className="font-mono text-[9.5px] text-white/60 uppercase tracking-wider block mb-1">
              Estimated Annual Growth
            </span>
            <span className="text-lg font-bold text-[#FDE351] tabular-nums">
              ₹{Math.round(annualRevenue).toLocaleString('en-IN')} /yr
            </span>
          </div>
        </div>

        <p className="text-[11px] text-white/55 font-medium leading-relaxed mt-6 relative z-10">
          *Estimate based on your selected {recoveryRate}% recovery assumption for inquiries lost to delayed replies or missed follow-ups.
        </p>

        <Link
          to="/signup"
          className="btn-premium-cta mt-7 w-full py-4 text-sm font-bold flex items-center justify-center gap-2 group relative z-10"
        >
          Stop Leaving Money On The Table
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </div>
  );
};

export const ROICalculatorSection: React.FC = () => {
  return (
    <section className="py-24 relative border-t border-[#0A0A0A]/10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="w-12 h-12 rounded-2xl bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] mb-4 mx-auto flex items-center justify-center">
            <AnimatedIcon name="chart" size={24} />
          </span>
          <Reveal as="span" y={8} className="lp-eyebrow">ROI Calculator</Reveal>
          <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight mb-4 text-[#0A0A0A] mt-3">
            Calculate Your Recovered Revenue
          </RevealText>
          <Reveal as="p" delay={0.15} className="text-sm md:text-base text-[#57564F] font-medium">
            See how much revenue is left unrecovered without automated lead pipelines.
          </Reveal>
        </div>

        <ROICalculator />
      </div>
    </section>
  );
};

export default ROICalculatorSection;
