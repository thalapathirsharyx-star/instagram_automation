import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useReducedMotion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  Image,
  Info,
  Lightbulb,
  Mic,
  Phone,
  PlusCircle,
  RefreshCw,
  Smile,
  Video,
  Wifi,
} from 'lucide-react';
import { Reveal, RevealText } from '../../components/motion/Reveal';

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

type Tone = 'calm' | 'warn' | 'hot' | 'stop' | 'brand';

const TONE: Record<Tone, { text: string; ink: string; dot: string; chip: string; bar: string }> = {
  calm: {
    text: 'text-emerald-400',
    ink: 'text-[#047857]',
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    bar: 'bg-emerald-500',
  },
  warn: {
    text: 'text-amber-400',
    ink: 'text-[#B45309]',
    dot: 'bg-[#F2B544]',
    chip: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
    bar: 'bg-[#F2B544]',
  },
  hot: {
    text: 'text-orange-400',
    ink: 'text-[#C2410C]',
    dot: 'bg-[#E8693C]',
    chip: 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]',
    bar: 'bg-[#E8693C]',
  },
  stop: {
    text: 'text-rose-400',
    ink: 'text-[#BE123C]',
    dot: 'bg-[#E11D48]',
    chip: 'bg-[#FFE4E6] text-[#9F1239] border-[#FECDD3]',
    bar: 'bg-[#E11D48]',
  },
  brand: {
    text: 'text-[#FDE351]',
    ink: 'text-[#0A0A0A]',
    dot: 'bg-[#FDE351]',
    chip: 'bg-[#FDE351] text-[#0A0A0A] border-[#D8B020]',
    bar: 'bg-[#0A0A0A]',
  },
};

const WAIT_PROGRESS: Record<string, number> = {
  '00:00': 6,
  '00:30': 20,
  '01:00': 36,
  '03:00': 68,
  '05:00': 100,
};

const WAITING_LOG = [
  { at: '00:00', text: 'Alex asks what you charge' },
  { at: '00:30', text: 'Message still unread' },
  { at: '01:00', text: 'They open two competitors' },
  { at: '03:00', text: 'Interest drops off sharply' },
  { at: '05:00', text: 'They buy somewhere else' },
];

const AUTOPILOT_LOG = [
  { at: '0:02', text: 'Flazly answers the pricing question' },
  { at: '0:15', text: 'Asks what they actually need' },
  { at: '0:34', text: 'Captures their email' },
  { at: '0:52', text: 'Sends a link to book a call' },
];

export const ProblemStorytelling: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.15 });
  const containerVisible = useInView(sectionRef, { once: true, amount: 0.05 });
  const reduceMotion = useReducedMotion();
  const visible = Boolean(containerVisible || reduceMotion);

  const [scene, setScene] = useState(1);
  const [timer, setTimer] = useState('00:00');
  const [showAiReply, setShowAiReply] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [cycleSeed, setCycleSeed] = useState(0);
  const [startFromWith, setStartFromWith] = useState(false);

  const startMode = useCallback((withMode: boolean) => {
    setStartFromWith(withMode);
    setCycleSeed((s) => s + 1);
  }, []);

  useEffect(() => {
    if (!isInView && cycleSeed === 0) return;

    let timeouts: ReturnType<typeof setTimeout>[] = [];
    const schedule = (fn: () => void, delay: number) => {
      timeouts.push(setTimeout(fn, delay));
    };

    const runSequence = () => {
      timeouts.forEach(clearTimeout);
      timeouts = [];

      if (startFromWith) {
        schedule(() => {
          setScene(5);
          setTimer('0:02');
          setShowTyping(true);
          setShowAiReply(false);
        }, 0);
        schedule(() => {
          setShowTyping(false);
          setShowAiReply(true);
        }, 650);
        schedule(() => { setScene(6); }, 1900);
        schedule(() => { setScene(7); }, 4200);
        schedule(() => { setStartFromWith(false); }, 9500);
        return;
      }

      // Scene 1: Incoming DM
      schedule(() => {
        setScene(1);
        setTimer('00:00');
        setShowAiReply(false);
        setShowTyping(false);
      }, 0);

      // Scene 2: Unanswered wait escalation
      schedule(() => { setScene(2); setTimer('00:00'); }, 1700);
      schedule(() => { setTimer('00:30'); }, 2500);
      schedule(() => { setTimer('01:00'); }, 3300);
      schedule(() => { setTimer('03:00'); }, 4100);
      schedule(() => { setTimer('05:00'); }, 4900);

      // Scene 3: Lost lead
      schedule(() => { setScene(3); setTimer('05:00'); }, 5500);

      // Scene 4: Replay transition
      schedule(() => {
        setScene(4);
        setTimer('—');
        setShowAiReply(false);
        setShowTyping(false);
      }, 7800);

      // Scene 5: Instant AI response
      schedule(() => {
        setScene(5);
        setTimer('0:02');
        setShowTyping(true);
      }, 9100);
      schedule(() => {
        setShowTyping(false);
        setShowAiReply(true);
      }, 9850);

      // Scene 6: Intent qualification
      schedule(() => { setScene(6); }, 11200);

      // Scene 7: Email captured & call booked
      schedule(() => { setScene(7); }, 13600);
    };

    runSequence();
    const interval = setInterval(runSequence, startFromWith ? 10000 : 17800);

    return () => {
      timeouts.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, [isInView, cycleSeed, startFromWith]);

  const isAutopilot = scene >= 5;
  const waitIndex = WAITING_LOG.findIndex((entry) => entry.at === timer);
  const autopilotShown = scene >= 7 ? 4 : scene === 6 ? 3 : scene === 5 ? 1 : 0;

  const tone: Tone =
    scene === 1 ? 'calm'
      : scene === 2 && (timer === '00:00' || timer === '00:30') ? 'warn'
        : scene === 2 && timer === '01:00' ? 'warn'
          : scene === 2 && timer === '03:00' ? 'hot'
            : scene === 2 || scene === 3 ? 'stop'
              : scene === 4 ? 'brand'
                : 'calm';

  const statusLabel =
    scene === 1 ? 'Message received'
      : scene === 2 && (timer === '00:00' || timer === '00:30' || timer === '01:00') ? 'Waiting on you'
        : scene === 2 && timer === '03:00' ? 'Losing interest'
          : scene === 2 || scene === 3 ? 'Lost'
            : scene === 4 ? 'Replaying with Flazly'
              : scene === 5 ? 'Flazly replied'
                : scene === 6 ? 'Qualifying'
                  : 'Call booked';

  const presence =
    scene === 1 ? { label: 'Active now', tone: 'calm' as Tone }
      : scene === 2 ? { label: `Active ${timer} ago`, tone }
        : scene === 3 ? { label: 'Gone', tone: 'stop' as Tone }
          : scene === 4 ? { label: 'Replaying', tone: 'brand' as Tone }
            : { label: 'Flazly is answering', tone: 'calm' as Tone };

  const progress = isAutopilot ? 100 : scene === 4 ? 0 : WAIT_PROGRESS[timer] ?? 0;
  const mood: Tone = isAutopilot ? 'calm' : tone;
  const withFlazly = scene >= 4;

  const insightText = isAutopilot
    ? 'Flazly answered right away, found out what they needed, and sent your booking link. You read the transcript afterwards.'
    : scene === 3
      ? 'Nothing here needed a person. It only needed an answer, and there was nobody free to give one.'
      : 'Most buyers message three or four businesses at once. The one that answers first usually keeps them.';

  return (
    <div ref={sectionRef} className="grid lg:grid-cols-12 gap-8 items-center mt-8 w-full text-left">
      {/* Left: Authentic Native iOS Instagram DM Dark Mode Screen */}
      <motion.div
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
        animate={visible ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.55, delay: 0, ease: TERRA_EASE }}
        className="lg:col-span-5 flex justify-center"
      >
        <div className="mockup-dark relative w-full max-w-[330px] rounded-[48px] p-[10px] bg-gradient-to-b from-[#2E2F34] via-[#121215] to-[#232428] shadow-[0_32px_70px_-24px_rgba(10,10,10,0.45),inset_0_0_0_1px_rgba(255,255,255,0.14)]">
          {/* OLED Black Screen */}
          <div className="rounded-[38px] bg-black text-white h-[584px] flex flex-col overflow-hidden relative font-sans">
            {/* iOS Status Bar + Dynamic Island */}
            <div className="relative px-6 pt-3 pb-1.5 flex items-center justify-between text-[12px] font-semibold tracking-tight text-white select-none shrink-0">
              <span>9:41</span>
              <span
                className="absolute left-1/2 top-2.5 -translate-x-1/2 w-[88px] h-[24px] rounded-full bg-black border border-white/[0.08]"
                aria-hidden="true"
              />
              <div className="flex items-center gap-1.5">
                <span className="flex items-end gap-[1.5px] h-2.5" aria-hidden="true">
                  <span className="w-[2px] h-1 bg-white rounded-full" />
                  <span className="w-[2px] h-1.5 bg-white rounded-full" />
                  <span className="w-[2px] h-2 bg-white rounded-full" />
                  <span className="w-[2px] h-2.5 bg-white rounded-full" />
                </span>
                <Wifi size={12} strokeWidth={2.3} aria-hidden="true" />
                <span className="w-[21px] h-[10.5px] rounded-[3px] border border-white/55 flex items-center p-[1.5px]" aria-hidden="true">
                  <span className="w-4/5 h-full bg-white rounded-[1px]" />
                </span>
              </div>
            </div>

            {/* Native Instagram DM Header */}
            <div className="px-3 py-2 border-b border-[#262626] flex items-center justify-between gap-2 shrink-0 bg-black">
              <div className="flex items-center gap-2 min-w-0">
                <ChevronLeft size={23} strokeWidth={1.9} className="text-white shrink-0 -ml-1" />
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-full p-[1.5px] bg-gradient-to-tr from-[#FEDA75] via-[#FA7E1E] to-[#D62976]">
                    <div className="w-full h-full rounded-full bg-[#1C1C1E] border border-black flex items-center justify-center text-[10px] font-bold text-white">
                      AR
                    </div>
                  </div>
                  {scene === 1 && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#1ED760] border-2 border-black" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-white leading-tight truncate">
                    alex.rivera
                  </p>
                  <p className={`text-[11px] leading-tight truncate flex items-center gap-1 ${scene === 1 ? 'text-[#A8A8A8]' : TONE[presence.tone].text}`}>
                    {presence.label}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 text-white shrink-0 pr-1">
                <Phone size={18} strokeWidth={1.75} aria-hidden="true" />
                <Video size={20} strokeWidth={1.75} aria-hidden="true" />
                <Info size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
            </div>

            {/* Native Instagram Chat Thread */}
            <div className="flex-1 min-h-0 px-3 py-3 flex flex-col justify-between overflow-hidden bg-black">
              <AnimatePresence mode="wait">
                {scene === 4 ? (
                  <motion.div
                    key="ig-rewind"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center"
                  >
                    <motion.div
                      animate={reduceMotion ? undefined : { rotate: -360 }}
                      transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                    >
                      <RefreshCw size={24} className="text-[#3797F0]" />
                    </motion.div>
                    <span className="text-xs font-medium text-[#A8A8A8]">
                      Same message, with Flazly
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key={withFlazly ? 'ig-with' : 'ig-without'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="flex-1 flex flex-col justify-end gap-2 overflow-hidden pb-1"
                  >
                    <div className="text-center text-[10px] font-medium text-[#737373] mb-auto pt-1 select-none">
                      Today 9:41 AM
                    </div>

                    {/* Incoming IG DM with bottom-left 24px avatar */}
                    <div className="flex items-end gap-2 max-w-[88%]">
                      <div className="w-6 h-6 rounded-full bg-[#262626] flex items-center justify-center text-[8.5px] font-semibold text-white shrink-0">
                        AR
                      </div>
                      <div className="rounded-[20px] rounded-bl-[5px] bg-[#262626] px-3.5 py-2 text-[12.5px] leading-[1.35] text-[#F5F5F5]">
                        Hi, I'm interested in your service. Can you share pricing?
                      </div>
                    </div>

                    {/* Waiting / Unread gap state */}
                    {scene === 2 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="my-auto flex flex-col items-center justify-center gap-2.5 py-4"
                      >
                        <span className={`w-10 h-10 rounded-full border border-dashed flex items-center justify-center ${TONE[tone].text} border-current`}>
                          <span className={`w-2 h-2 rounded-full animate-pulse ${TONE[tone].dot}`} />
                        </span>
                        <span className={`text-[11.5px] font-medium ${TONE[tone].text}`}>
                          No reply for {timer}
                        </span>
                      </motion.div>
                    )}

                    {/* Lost lead state */}
                    {scene === 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="my-auto flex flex-col items-center justify-center gap-1 py-4 text-center px-3"
                      >
                        <span className="text-[13px] font-semibold text-rose-400">Alex stopped waiting</span>
                        <span className="text-[11.5px] text-[#8E8E8E]">They bought from someone who replied</span>
                      </motion.div>
                    )}

                    {/* Outgoing typing indicator (Instagram dark bubble) */}
                    {isAutopilot && showTyping && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="self-end rounded-[20px] rounded-br-[5px] bg-[#262626] px-3.5 py-2.5 inline-flex items-center gap-1"
                      >
                        <span className="w-1.5 h-1.5 bg-[#A8A8A8] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#A8A8A8] rounded-full animate-bounce" style={{ animationDelay: '140ms' }} />
                        <span className="w-1.5 h-1.5 bg-[#A8A8A8] rounded-full animate-bounce" style={{ animationDelay: '280ms' }} />
                      </motion.div>
                    )}

                    {/* Native Instagram Outgoing Gradient/Blue Message Bubble */}
                    {isAutopilot && showAiReply && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease: TERRA_EASE }}
                        className="self-end max-w-[84%] rounded-[20px] rounded-br-[5px] bg-gradient-to-b from-[#5B51D8] to-[#3797F0] px-3.5 py-2 text-[12px] leading-[1.35] text-white"
                      >
                        Thanks for reaching out. Free includes 250 DMs/mo, and Pro is ₹2,499/mo. What are you hoping to automate?
                      </motion.div>
                    )}

                    {scene >= 6 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.3, ease: TERRA_EASE }}
                        className="flex items-end gap-2 max-w-[84%]"
                      >
                        <div className="w-6 h-6 rounded-full bg-[#262626] flex items-center justify-center text-[8.5px] font-semibold text-white shrink-0">
                          AR
                        </div>
                        <div className="rounded-[20px] rounded-bl-[5px] bg-[#262626] px-3.5 py-2 text-[12px] leading-[1.35] text-[#F5F5F5]">
                          Lead gen for my D2C brand.
                        </div>
                      </motion.div>
                    )}

                    {scene >= 6 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.75, duration: 0.3, ease: TERRA_EASE }}
                        className="self-end max-w-[84%] rounded-[20px] rounded-br-[5px] bg-[#3797F0] px-3.5 py-2 text-[12px] leading-[1.35] text-white"
                      >
                        Perfect. What's the best email to send details to?
                      </motion.div>
                    )}

                    {scene >= 7 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25, duration: 0.3, ease: TERRA_EASE }}
                        className="flex items-end gap-2 max-w-[84%]"
                      >
                        <div className="w-6 h-6 rounded-full bg-[#262626] flex items-center justify-center text-[8.5px] font-semibold text-white shrink-0">
                          AR
                        </div>
                        <div className="rounded-[20px] rounded-bl-[5px] bg-[#262626] px-3.5 py-2 text-[12px] leading-[1.35] text-[#F5F5F5]">
                          alex@riveramedia.co
                        </div>
                      </motion.div>
                    )}

                    {scene >= 7 && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.85, duration: 0.3, ease: TERRA_EASE }}
                        className="flex flex-col items-end gap-0.5"
                      >
                        <div className="max-w-[84%] rounded-[20px] rounded-br-[5px] bg-[#3797F0] px-3.5 py-2 text-[12px] leading-[1.35] text-white">
                          Sent. Here's a link if you'd like to talk it through: flazly.com/book
                        </div>
                        <span className="text-[9.5px] text-[#737373] pr-1">Seen</span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Native Instagram iOS Composer Bar + Home Indicator */}
            <div className="px-3 pb-2.5 pt-1 bg-black shrink-0">
              <div className="rounded-full bg-[#262626] min-h-[40px] pl-1.5 pr-3 py-1 flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#3797F0] text-white flex items-center justify-center shrink-0">
                  <Camera size={14} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="text-[12.5px] text-[#A8A8A8] flex-1 select-none">
                  Message...
                </span>
                <div className="flex items-center gap-2.5 text-[#F5F5F5] shrink-0">
                  <Mic size={16} strokeWidth={1.8} aria-hidden="true" />
                  <Image size={16} strokeWidth={1.8} aria-hidden="true" />
                  <Smile size={16} strokeWidth={1.8} aria-hidden="true" />
                  <PlusCircle size={16} strokeWidth={1.8} aria-hidden="true" />
                </div>
              </div>
              <div className="w-[104px] h-[4px] rounded-full bg-white/85 mx-auto mt-2.5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Right Bento Card: Matched Warm Cream Interactive Timeline & Switch */}
      <motion.div
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
        animate={visible ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.55, delay: 0.09, ease: TERRA_EASE }}
        className="lg:col-span-7 flex"
      >
        <div className="rounded-[28px] bg-white border border-[#E4DFD3] shadow-[0_20px_48px_-28px_rgba(10,10,10,0.16)] w-full min-h-[540px] lg:h-[604px] flex flex-col justify-between p-6 sm:p-7">
          <div className="space-y-5">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FEDA75] via-[#FA7E1E] to-[#D62976] p-[1.5px] shrink-0">
                  <span className="w-full h-full rounded-full bg-white flex items-center justify-center text-[11px] font-bold text-[#0A0A0A]">
                    AR
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-bold text-[#0A0A0A] leading-tight">alex.rivera</span>
                  <span className="block text-xs text-[#57564F] mt-0.5">One lead, one question</span>
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold whitespace-nowrap transition-colors duration-300 ${
                  TONE[isAutopilot ? 'calm' : tone].chip
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${TONE[isAutopilot ? 'calm' : tone].dot}`} />
                {statusLabel}
              </span>
            </div>

            {/* Interactive Segmented Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3]">
              <button
                type="button"
                onClick={() => startMode(false)}
                className={`relative py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  !withFlazly ? 'text-[#0A0A0A]' : 'text-[#57564F] hover:text-[#0A0A0A]'
                }`}
              >
                {!withFlazly && (
                  <motion.span
                    layoutId="problem-mode-switch"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-2xs border border-[#E4DFD3]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48]" />
                  Without Flazly
                </span>
              </button>

              <button
                type="button"
                onClick={() => startMode(true)}
                className={`relative py-2.5 px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  withFlazly ? 'text-[#0A0A0A]' : 'text-[#57564F] hover:text-[#0A0A0A]'
                }`}
              >
                {withFlazly && (
                  <motion.span
                    layoutId="problem-mode-switch"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-[#FDE351] shadow-2xs border border-[#D8B020]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" />
                  With Flazly
                </span>
              </button>
            </div>

            {/* Clock & Progress Bar */}
            <div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span
                  className={`font-bold text-[46px] sm:text-[54px] leading-none tracking-tight tabular-nums transition-colors duration-300 ${
                    TONE[mood].ink
                  }`}
                >
                  {timer}
                </span>
                <span className="text-sm font-medium text-[#57564F]">
                  {isAutopilot ? 'to first reply' : scene === 4 ? '' : 'and still no answer'}
                </span>
              </div>

              <div className="mt-3.5 h-2 rounded-full bg-[#ECE8DE] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.45, ease: TERRA_EASE }}
                  className={`h-full rounded-full ${TONE[mood].bar}`}
                />
              </div>
            </div>
          </div>

          {/* Step Log */}
          <div className="py-4">
            <ol className="space-y-1.5">
              {(isAutopilot ? AUTOPILOT_LOG : WAITING_LOG).map((entry, index) => {
                const reached = isAutopilot
                  ? index < autopilotShown
                  : scene >= 3
                    ? true
                    : index <= Math.max(waitIndex, 0);
                const isLatest = isAutopilot
                  ? index === autopilotShown - 1
                  : index === waitIndex;
                const entryTone: Tone = isAutopilot
                  ? 'calm'
                  : index >= 3
                    ? 'stop'
                    : index >= 1
                      ? 'warn'
                      : 'calm';

                return (
                  <li
                    key={`${isAutopilot ? 'a' : 'w'}-${entry.at}`}
                    className={`px-3 py-2.5 rounded-xl flex items-center gap-3.5 transition-all duration-200 ${
                      isLatest && reached
                        ? 'bg-[#F4F1EA]'
                        : reached
                          ? 'opacity-100'
                          : 'opacity-45'
                    }`}
                  >
                    <span className="flex items-center justify-center w-4 shrink-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full transition-transform duration-200 ${
                          reached ? TONE[entryTone].dot : 'bg-[#D5CFC1]'
                        } ${isLatest && reached ? 'scale-125' : ''}`}
                      />
                    </span>
                    <span className="font-mono text-xs tabular-nums w-11 shrink-0 text-[#57564F]">
                      {entry.at}
                    </span>
                    <span
                      className={`text-sm transition-colors duration-200 ${
                        isLatest && reached
                          ? `font-semibold ${TONE[entryTone].ink}`
                          : 'font-medium text-[#0A0A0A]'
                      }`}
                    >
                      {entry.text}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Warm Insight Strip */}
          <div className="rounded-2xl bg-[#F4F1EA] border border-[#E4DFD3] px-4 py-3.5 flex items-start gap-3 shrink-0">
            <span className="w-7 h-7 rounded-lg bg-[#FDE351] border border-[#D8B020] text-[#0A0A0A] flex items-center justify-center shrink-0 mt-0.5">
              <Lightbulb size={15} aria-hidden="true" />
            </span>
            <p className="text-[13.5px] leading-relaxed text-[#57564F]">
              {insightText}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export const ProblemSection: React.FC = () => {
  return (
    <section className="py-16 md:py-24 px-4 sm:px-6 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <Reveal as="span" y={10} className="lp-eyebrow">The Cost Of Waiting</Reveal>
            <RevealText as="h2" className="lp-title text-3xl md:text-5xl font-bold tracking-tight text-[#0A0A0A] mt-2">
              Every unanswered DM is somebody else's customer.
            </RevealText>
          </div>
          <Reveal as="p" delay={0.1} className="text-sm md:text-base text-[#57564F] max-w-md leading-relaxed">
            Your next buyer is in your inbox right now, asking what you charge. Here is what
            the next five minutes cost you.
          </Reveal>
        </div>

        <ProblemStorytelling />
      </div>
    </section>
  );
};

export default ProblemSection;
