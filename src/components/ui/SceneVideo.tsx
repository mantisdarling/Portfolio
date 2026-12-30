"use client";

import { useEffect, useRef } from "react";
import { useMotionPreference } from "@/components/chrome/MotionProvider";

export function SceneVideo({
  name,
  label,
  className,
}: {
  name: string;
  label?: string;
  className: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const { reduced } = useMotionPreference();
  useEffect(() => {
    const video = ref.current;
    if (!video || reduced)
      return;
    let near = false;
    const sync = () => {
      if (!near || document.hidden) return video.pause();
      if (!video.hasAttribute("src")) {
        const size = matchMedia("(max-width: 767px)").matches
          ? "mobile"
          : "wide";
        video.src = "/videos/web/" + name + "-" + size + ".mp4";
      }
      void video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = !!entry?.isIntersecting;
        sync();
      },
      { rootMargin: "160px" },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [name, reduced]);
  return (
    <video
      ref={ref}
      playsInline
      muted
      loop
      preload="none"
      aria-label={label}
      poster={"/videos/web/" + name + "-poster.jpg"}
      className={className}
    />
  );
}
