"use client";
import {useMotionPreference} from "@/components/chrome/MotionProvider";

import Link from "next/link";
import { useState } from "react";
import type { ReactNode } from "react";
import { useSound } from "@/components/chrome/SoundProvider";

interface MetalButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}

/**
 * Magnetic chrome pill CTA button.
 */
export function MetalButton({
  children,
  onClick,
  href,
  className = "",
}: MetalButtonProps) {
  const { playChime } = useSound();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const {reduced}=useMotionPreference();
  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      reduced
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
    setOffset({ x, y });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const style = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
  };

  const inner = <span className="metal-btn__inner">{children}</span>;

  if (href) {
    return (
      <Link
        href={href}
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={style}
        className={`metal-btn ${className}`.trim()}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        playChime();
        if (onClick) onClick();
      }}
      onMouseMove={onMove}
      onMouseLeave={reset}
      style={style}
      className={`metal-btn cursor-pointer ${className}`.trim()}
    >
      {inner}
    </button>
  );
}
