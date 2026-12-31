import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import { SmoothScroll } from './motion/SmoothScroll';

interface MarketingLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({
  title,
  description,
  children,
}) => {
  useEffect(() => {
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute('content', description);
    }
  }, [title, description]);

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <div className="landing-page font-inter selection:bg-[#FDE351]/40 selection:text-[#0A0A0A] min-h-screen relative overflow-x-clip">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[999999] focus:px-4 focus:py-2 focus:bg-[#FDE351] focus:text-[#0A0A0A] focus:font-bold focus:rounded-lg focus:shadow-xl focus:outline-none"
          >
            Skip to main content
          </a>

          <Navbar />

          <main id="main-content" tabIndex={-1} className="relative z-[1] pt-[76px] md:pt-[84px] outline-none">
            {children}
          </main>

          <Footer />
        </div>
      </SmoothScroll>
    </MotionConfig>
  );
};

export default MarketingLayout;
