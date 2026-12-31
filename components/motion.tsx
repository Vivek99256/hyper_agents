"use client";
import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

/** The one curve everything arrives on: quick away, long settle. */
export const EASE = [0.16, 1, 0.3, 1] as const;

const ONE_NUMBER = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/;

/** A figure that counts up to itself. A date, a year, "12 of 40" or words are shown as they are. */
export function CountUp({ value, live }: { value: string; live?: boolean }) {
  const still = useReducedMotion();
  const m = ONE_NUMBER.exec(value);
  const target = m ? Number(m[2].replace(/,/g, "")) : 0;
  const run = !!live && !still && !!m && target > 1 && !/^(19|20)\d\d$/.test(m[2]);
  const [now, setNow] = useState<number | null>(run ? 0 : null);
  useEffect(() => {
    if (!run) { setNow(null); return; }
    const c = animate(0, target, { duration: 1.1, ease: EASE, onUpdate: setNow, onComplete: () => setNow(null) });
    return () => c.stop();
  }, [run, target]);
  if (now === null || !m) return <>{value}</>;
  const places = m[2].split(".")[1]?.length ?? 0;
  return <><span aria-hidden>{m[1]}{now.toLocaleString("en-IN", { minimumFractionDigits: places, maximumFractionDigits: places })}{m[3]}</span><span className="sr-only">{value}</span></>;
}
