'use client';

import { motion, useReducedMotion } from 'framer-motion';

type Props = {
  value: string;
  className?: string;
  /** stagger offset in seconds, so stacked rows roll one after another */
  delay?: number;
  /** direction of travel: 1 = next card (rolls up), -1 = previous card (rolls down) */
  direction?: number;
  as?: 'span' | 'div';
};

/**
 * Single-slot masked roll. Only one value is ever mounted: a new key replaces the old node
 * instantly (no exit animation), and the incoming value slides in from the clip edge. Rapid
 * scrubbing therefore can never stack two titles in the slot. Transform + opacity only.
 */
export function SlotText({ value, className = '', delay = 0, direction = 1, as = 'span' }: Props) {
  const reduce = useReducedMotion();
  const Tag = as === 'div' ? motion.div : motion.span;
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <Tag
        key={value}
        className="block will-change-transform"
        initial={reduce ? { opacity: 0 } : { y: direction > 0 ? '100%' : '-100%', opacity: 0 }}
        animate={reduce ? { opacity: 1 } : { y: '0%', opacity: 1 }}
        transition={{ duration: reduce ? 0.12 : 0.24, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {value}
      </Tag>
    </span>
  );
}
