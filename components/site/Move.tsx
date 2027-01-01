"use client";

import { animate, motion, MotionConfig, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { formatMnt } from "@/lib/config";

const EASE = [0.2, 0.7, 0.2, 1] as const;

/** Гүйлгэхэд доороос аажим гарч ирнэ. */
export function Rise({ children, delay = 0, className, now = false }: { children: ReactNode; delay?: number; className?: string; /** Хуудас нээгдмэгц */ now?: boolean }) {
  const shown = { opacity: 1, y: 0 };
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 26 }}
        {...(now ? { animate: shown } : { whileInView: shown, viewport: { once: true, margin: "0px 0px -60px 0px" } })}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

/** Нүүр зургийг удаан ойртуулна. */
export function Drift({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.img
        src={src}
        alt={alt}
        fetchPriority="high"
        className={className}
        initial={{ scale: 1.04 }}
        animate={{ scale: 1.16 }}
        transition={{ duration: 18, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
      />
    </MotionConfig>
  );
}

/** Дүн 0-ээс гүйж тогтоно. JS-гүй үед шууд бүтэн дүн харагдана. */
export function Price({ amount }: { amount: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!seen || still || !el) return;
    const run = animate(0, amount, { duration: 1.6, ease: EASE, onUpdate: (v) => { el.textContent = formatMnt(Math.round(v / 100) * 100); } });
    run.then(() => { el.textContent = formatMnt(amount); });
    return () => { run.stop(); el.textContent = formatMnt(amount); };
  }, [seen, still, amount]);
  return <><span ref={ref} aria-hidden="true">{formatMnt(amount)}</span><span className="sr-only">{formatMnt(amount)}</span></>;
}
