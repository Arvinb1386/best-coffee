import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LUXURY_EASE } from '../utils/motionPresets';
import { CoffeeCupIcon } from './Icons';

export type LoaderStage = 'loading' | 'flying' | 'ready';

export const BRAND_CUP_LAYOUT_ID = 'brand-coffee-cup';

export const BRAND_CUP_FLIGHT_DURATION_MS = 850;

export const BRAND_CUP_FLIGHT_TRANSITION = {
  layout: {
    duration: BRAND_CUP_FLIGHT_DURATION_MS / 1000,
    ease: [0.22, 1, 0.36, 1] as const,
  },
};

interface PageLoaderProps {
  stage: LoaderStage;
}

export function PageLoader({ stage }: PageLoaderProps) {
  const showBackdrop = stage !== 'ready';
  const showCenterCup = stage === 'loading';

  return (
    <>
      {/* Full-screen warm cream backdrop stays solid during BOTH loading & cup flight, fading out only once ready */}
      <AnimatePresence>
        {showBackdrop && (
          <motion.div
            key="page-loader-backdrop"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: LUXURY_EASE }}
            aria-label="در حال بارگذاری کافه"
            role="status"
            data-loader-stage={stage}
            className="fixed inset-0 z-50 bg-[#EFE5DF]"
          />
        )}
      </AnimatePresence>

      {/* Shared-element coffee cup mounted outside AnimatePresence so FLIP flight fires immediately */}
      {showCenterCup && (
        <div
          className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          <motion.div
            layoutId={BRAND_CUP_LAYOUT_ID}
            transition={BRAND_CUP_FLIGHT_TRANSITION}
            className="w-16 h-16 sm:w-[72px] sm:h-[72px] text-[#4E2219] flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0.35 }}
              animate={{ opacity: [0.22, 1, 0.22] }}
              transition={{
                duration: 1.25,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-full h-full flex items-center justify-center"
            >
              <CoffeeCupIcon className="w-full h-full" />
            </motion.div>
          </motion.div>
        </div>
      )}
    </>
  );
}
