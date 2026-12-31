import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type UseCasePortraitId = 'ecommerce' | 'creators' | 'coaches' | 'agencies' | 'local';

interface PortraitProps {
  id: UseCasePortraitId;
  hovered?: boolean;
  delay?: number;
}

const TERRA_EASE = [0.16, 1, 0.3, 1] as const;

const BLINK_DURATIONS: Record<UseCasePortraitId, number> = {
  ecommerce: 4.4,
  creators: 5.1,
  coaches: 4.7,
  agencies: 5.5,
  local: 4.9,
};

/** Soft almond editorial eye pair aligned at exact y=96 so CSS fill-box scaleY blinks symmetrically. */
const AnimatedEyes: React.FC<{
  id: UseCasePortraitId;
  browColor: string;
  lashColor?: string;
}> = ({ id, browColor, lashColor = '#181412' }) => {
  const reduceMotion = useReducedMotion();
  const duration = BLINK_DURATIONS[id];

  return (
    <g>
      {/* Subtle relaxed arched eyebrows */}
      <path
        d="M 86 84 Q 93 80 100 83"
        fill="none"
        stroke={browColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M 120 83 Q 127 80 134 84"
        fill="none"
        stroke={browColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Synchronized symmetric eyelids */}
      <motion.g
        style={{ transformOrigin: 'center center', transformBox: 'fill-box' }}
        animate={
          reduceMotion
            ? undefined
            : { scaleY: [1, 1, 1, 0.08, 1, 1] }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                duration,
                repeat: Infinity,
                times: [0, 0.88, 0.91, 0.94, 0.97, 1],
                ease: 'easeInOut',
              }
        }
      >
        {/* Left eye */}
        <path
          d="M 87 96 Q 94 91.5 100 96 Q 94 100 87 96 Z"
          fill="#FFFFFF"
          fillOpacity="0.88"
        />
        <ellipse cx="94" cy="96" rx="3.1" ry="3.2" fill={lashColor} />
        <path
          d="M 86.5 96 Q 94 91 100.5 95.8"
          fill="none"
          stroke={lashColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="95.2" cy="94.7" r="0.9" fill="#FFFFFF" />

        {/* Right eye */}
        <path
          d="M 120 96 Q 126 91.5 133 96 Q 126 100 120 96 Z"
          fill="#FFFFFF"
          fillOpacity="0.88"
        />
        <ellipse cx="126" cy="96" rx="3.1" ry="3.2" fill={lashColor} />
        <path
          d="M 119.5 95.8 Q 126 91 133.5 96"
          fill="none"
          stroke={lashColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="127.2" cy="94.7" r="0.9" fill="#FFFFFF" />
      </motion.g>
    </g>
  );
};

export const UseCasePortrait: React.FC<PortraitProps> = ({ id, hovered = false, delay = 0 }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.svg
      viewBox="0 0 220 205"
      className="w-full h-full overflow-visible select-none"
      aria-hidden="true"
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: hovered ? -5 : 0, scale: hovered ? 1.035 : 1 }}
      transition={{ duration: 0.55, delay, ease: TERRA_EASE }}
    >
      <defs>
        {/* Warm fair-light skin palette */}
        <linearGradient id={`skin-light-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBE5D4" />
          <stop offset="100%" stopColor="#ECC4AB" />
        </linearGradient>
        <linearGradient id={`neck-light-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D7A78D" />
          <stop offset="100%" stopColor="#F0CAAE" />
        </linearGradient>

        {/* Warm medium-olive skin palette */}
        <linearGradient id={`skin-warm-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D39D7C" />
          <stop offset="100%" stopColor="#B87E5D" />
        </linearGradient>
        <linearGradient id={`neck-warm-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A6447" />
          <stop offset="100%" stopColor="#C18868" />
        </linearGradient>

        {/* Deep espresso skin palette */}
        <linearGradient id={`skin-deep-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8A573D" />
          <stop offset="100%" stopColor="#6D412C" />
        </linearGradient>
        <linearGradient id={`neck-deep-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#563120" />
          <stop offset="100%" stopColor="#774832" />
        </linearGradient>

        {/* Subtle cheek warmth */}
        <radialGradient id={`blush-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E67A62" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#E67A62" stopOpacity="0" />
        </radialGradient>

        {/* Hair gradients */}
        <linearGradient id={`hair-blonde-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E3BC68" />
          <stop offset="100%" stopColor="#B88735" />
        </linearGradient>
        <linearGradient id={`hair-espresso-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26201D" />
          <stop offset="100%" stopColor="#120F0E" />
        </linearGradient>
        <linearGradient id={`hair-chestnut-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6D4730" />
          <stop offset="100%" stopColor="#462B1B" />
        </linearGradient>
      </defs>

      {/* Gentle breathing float on the upper portrait */}
      <motion.g
        style={{ transformOrigin: '110px 205px' }}
        animate={reduceMotion ? undefined : { y: [0, -2.5, 0] }}
        transition={
          reduceMotion
            ? undefined
            : { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {id === 'ecommerce' && (
          <g>
            {/* Boutique founder: chestnut hair in sleek parted waves, cream knit, terracotta tailored jacket */}
            <path d="M 67 96 Q 63 50 110 46 Q 157 50 153 96 L 154 146 Q 110 155 66 146 Z" fill={`url(#hair-chestnut-${id})`} />
            {/* Shoulders & jacket */}
            <path d="M 36 205 C 38 164 68 148 110 148 C 152 148 182 164 184 205 Z" fill="#231D1A" />
            <path d="M 80 149 L 110 176 L 140 149 L 128 205 L 92 205 Z" fill="#F8F3EA" />
            {/* Neck + chin shadow */}
            <path d="M 96 125 L 96 154 Q 110 164 124 154 L 124 125 Z" fill={`url(#neck-light-${id})`} />
            <ellipse cx="110" cy="133" rx="13" ry="6" fill="#000000" fillOpacity="0.1" />
            {/* Ears + gold hoop earrings */}
            <ellipse cx="75" cy="99" rx="5.5" ry="9.5" fill={`url(#skin-light-${id})`} />
            <ellipse cx="145" cy="99" rx="5.5" ry="9.5" fill={`url(#skin-light-${id})`} />
            <circle cx="74" cy="110" r="4" fill="none" stroke="#F4C752" strokeWidth="2.2" />
            <circle cx="146" cy="110" r="4" fill="none" stroke="#F4C752" strokeWidth="2.2" />
            {/* Head */}
            <rect x="76" y="55" width="68" height="80" rx="33" fill={`url(#skin-light-${id})`} />
            {/* Cheeks */}
            <circle cx="88" cy="107" r="9.5" fill={`url(#blush-${id})`} />
            <circle cx="132" cy="107" r="9.5" fill={`url(#blush-${id})`} />
            {/* Parted front hair sweep */}
            <path d="M 74 92 Q 74 53 110 51 Q 146 53 146 92 Q 134 72 114 68 Q 92 71 74 92 Z" fill={`url(#hair-chestnut-${id})`} />
            {/* Nose + smile */}
            <path d="M 110 95 Q 113 105 107.5 108" fill="none" stroke="#B68064" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 101 117.5 Q 110 122.5 119 117.5" fill="none" stroke="#A6674F" strokeWidth="2" strokeLinecap="round" />
            <AnimatedEyes id={id} browColor="#4A2E1E" />
          </g>
        )}

        {id === 'creators' && (
          <g>
            {/* Creator: warm deep skin tone, textured fade + headband, sleek dark glasses, charcoal sweatshirt w/ cream V */}
            {/* Shoulders & charcoal sweatshirt */}
            <path d="M 36 205 C 38 164 68 148 110 148 C 152 148 182 164 184 205 Z" fill="#1E2023" />
            <path d="M 88 148 L 110 175 L 132 148 L 126 148 L 110 166 L 94 148 Z" fill="#F2ECE1" />
            <path d="M 94 134 Q 110 144 126 134" fill="none" stroke="#131416" strokeWidth="3" strokeLinecap="round" />
            {/* Neck */}
            <path d="M 96 125 L 96 154 Q 110 163 124 154 L 124 125 Z" fill={`url(#neck-deep-${id})`} />
            <ellipse cx="110" cy="133" rx="13" ry="6" fill="#000000" fillOpacity="0.16" />
            {/* Ears */}
            <ellipse cx="75" cy="99" rx="5.5" ry="9.5" fill={`url(#skin-deep-${id})`} />
            <ellipse cx="145" cy="99" rx="5.5" ry="9.5" fill={`url(#skin-deep-${id})`} />
            {/* Hair fade */}
            <path d="M 76 86 Q 76 50 110 49 Q 144 50 144 86 Z" fill="#3D2418" />
            {/* Head */}
            <rect x="76" y="55" width="68" height="80" rx="33" fill={`url(#skin-deep-${id})`} />
            {/* Signature sleek headband (nodding to Hearthly character 2) */}
            <path d="M 76 80 Q 110 62 144 80 L 143 68 Q 110 52 77 68 Z" fill="#141416" />
            <AnimatedEyes id={id} browColor="#1A120E" lashColor="#120C0A" />
            {/* Crisp dark-framed glasses */}
            <g fill="none" stroke="#141416" strokeWidth="2.8" strokeLinejoin="round">
              <rect x="81" y="88.5" width="23" height="16" rx="5.5" fill="#FFFFFF" fillOpacity="0.09" />
              <rect x="116" y="88.5" width="23" height="16" rx="5.5" fill="#FFFFFF" fillOpacity="0.09" />
              <path d="M 104 94.5 Q 110 92 116 94.5" />
            </g>
            {/* Nose + warm smile */}
            <path d="M 110 97 Q 113 106 107.5 109" fill="none" stroke="#4D2919" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 101 118.5 Q 110 123.5 119 118.5" fill="none" stroke="#3F2114" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {id === 'coaches' && (
          <g>
            {/* Coach: warm blonde long silhouette + forest green crewneck sweater (Hearthly character 1 aesthetic) */}
            <path d="M 62 152 L 62 94 Q 62 46 110 46 Q 158 46 158 94 L 158 152 Q 110 160 62 152 Z" fill={`url(#hair-blonde-${id})`} />
            {/* Forest emerald crewneck */}
            <path d="M 36 205 C 38 164 68 148 110 148 C 152 148 182 164 184 205 Z" fill="#18473D" />
            <path d="M 88 150 Q 110 164 132 150" fill="none" stroke="#11362E" strokeWidth="5.5" strokeLinecap="round" />
            {/* Neck */}
            <path d="M 96 125 L 96 154 Q 110 163 124 154 L 124 125 Z" fill={`url(#neck-light-${id})`} />
            <ellipse cx="110" cy="133" rx="13" ry="5.5" fill="#000000" fillOpacity="0.1" />
            {/* Ears */}
            <ellipse cx="75" cy="99" rx="5.5" ry="9" fill={`url(#skin-light-${id})`} />
            <ellipse cx="145" cy="99" rx="5.5" ry="9" fill={`url(#skin-light-${id})`} />
            {/* Head */}
            <rect x="76" y="55" width="68" height="80" rx="33" fill={`url(#skin-light-${id})`} />
            {/* Cheeks */}
            <circle cx="88" cy="107" r="10" fill={`url(#blush-${id})`} />
            <circle cx="132" cy="107" r="10" fill={`url(#blush-${id})`} />
            {/* Hair crown band */}
            <path d="M 76 86 Q 110 56 144 86 Q 140 58 110 55 Q 80 58 76 86 Z" fill="#F2D792" fillOpacity="0.55" />
            {/* Nose + gentle smile */}
            <path d="M 110 95 Q 113 105 107.5 108" fill="none" stroke="#C58B70" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 101 118 Q 110 123 119 118" fill="none" stroke="#A86954" strokeWidth="1.9" strokeLinecap="round" />
            <AnimatedEyes id={id} browColor="#8B6633" />
          </g>
        )}

        {id === 'agencies' && (
          <g>
            {/* Agency lead: sleek parted espresso hair + gold pearl earring + coral blazer w/ dark lapels (Hearthly character 3) */}
            <path d="M 63 152 L 63 92 Q 63 46 110 46 Q 157 46 157 92 L 157 152 Q 110 160 63 152 Z" fill={`url(#hair-espresso-${id})`} />
            {/* Warm coral top + dark structured collar corners */}
            <path d="M 36 205 C 38 164 68 148 110 148 C 152 148 182 164 184 205 Z" fill="#D4663E" />
            <polygon points="82,150 94,167 74,173" fill="#181512" />
            <polygon points="138,150 126,167 146,173" fill="#181512" />
            {/* Neck */}
            <path d="M 96 125 L 96 154 Q 110 163 124 154 L 124 125 Z" fill={`url(#neck-warm-${id})`} />
            <ellipse cx="110" cy="133" rx="13" ry="6" fill="#000000" fillOpacity="0.14" />
            {/* Ears + gold stud */}
            <ellipse cx="75" cy="99" rx="5.5" ry="9" fill={`url(#skin-warm-${id})`} />
            <ellipse cx="145" cy="99" rx="5.5" ry="9" fill={`url(#skin-warm-${id})`} />
            <circle cx="146" cy="108" r="3.4" fill="#FDE351" stroke="#B68B14" strokeWidth="1" />
            {/* Head */}
            <rect x="76" y="55" width="68" height="80" rx="33" fill={`url(#skin-warm-${id})`} />
            {/* Parted front hair + thin hairband */}
            <path d="M 76 82 Q 110 56 144 82 Q 138 55 110 54 Q 82 55 76 82 Z" fill={`url(#hair-espresso-${id})`} />
            <line x1="110" y1="49" x2="110" y2="66" stroke="#C59071" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 76 82 Q 110 64 144 82" fill="none" stroke="#181512" strokeWidth="4.2" />
            {/* Nose + smile */}
            <path d="M 110 95 Q 113 105 107.5 108" fill="none" stroke="#855136" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 101 118 Q 110 123 119 118" fill="none" stroke="#7A4831" strokeWidth="1.9" strokeLinecap="round" />
            <AnimatedEyes id={id} browColor="#1A1512" />
          </g>
        )}

        {id === 'local' && (
          <g>
            {/* Local owner: clean beard, espresso hairband brim, deep pine sweater w/ golden suspender lines (Hearthly character 4) */}
            {/* Sweater + yellow vertical trim */}
            <path d="M 36 205 C 38 164 68 148 110 148 C 152 148 182 164 184 205 Z" fill="#1A4436" />
            <rect x="72" y="160" width="7" height="45" rx="2" fill="#FDE351" />
            <rect x="141" y="160" width="7" height="45" rx="2" fill="#FDE351" />
            <path d="M 88 150 Q 110 163 132 150" fill="none" stroke="#123127" strokeWidth="5.5" strokeLinecap="round" />
            {/* Neck */}
            <path d="M 96 125 L 96 154 Q 110 163 124 154 L 124 125 Z" fill={`url(#neck-light-${id})`} />
            <ellipse cx="110" cy="133" rx="13" ry="6" fill="#000000" fillOpacity="0.12" />
            {/* Ears */}
            <ellipse cx="75" cy="99" rx="5.5" ry="9" fill={`url(#skin-light-${id})`} />
            <ellipse cx="145" cy="99" rx="5.5" ry="9" fill={`url(#skin-light-${id})`} />
            {/* Head */}
            <rect x="76" y="55" width="68" height="80" rx="33" fill={`url(#skin-light-${id})`} />
            {/* Beard + neat mustache */}
            <path d="M 76 101 Q 78 139 110 139 Q 142 139 144 101 Q 134 114 110 114 Q 86 114 76 101 Z" fill={`url(#hair-chestnut-${id})`} />
            <path d="M 97 112 Q 110 107 123 112 Q 118 117 110 116 Q 102 117 97 112 Z" fill="#462B1B" />
            {/* Hair sweep */}
            <path d="M 75 81 Q 110 66 145 81 Q 141 59 110 58 Q 79 59 75 81 Z" fill={`url(#hair-chestnut-${id})`} />
            {/* Nose + subtle smile over beard */}
            <path d="M 110 95 Q 113 105 107.5 108" fill="none" stroke="#B68064" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 103 119 Q 110 122 117 119" fill="none" stroke="#F8E7D7" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
            <AnimatedEyes id={id} browColor="#4A2E1E" />
          </g>
        )}
      </motion.g>
    </motion.svg>
  );
};
