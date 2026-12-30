"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";

const Preference = createContext({ reduced: false, toggle: () => {} });
export const useMotionPreference = () => useContext(Preference);

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      let value = query.matches;
      try {
        const saved = localStorage.getItem("portfolio-reduce");
        if (saved !== null) value = saved === "true";
      } catch {}
      setReduced(value);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-reduced", reduced);
    document.documentElement.toggleAttribute("data-full-motion", !reduced);
  }, [reduced]);
  function toggle() {
    try {
      localStorage.setItem("portfolio-reduce", String(!reduced));
    } catch {}
    setReduced(!reduced);
  }
  return (
    <Preference.Provider value={{ reduced, toggle }}>
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>
        {children}
      </MotionConfig>
    </Preference.Provider>
  );
}
