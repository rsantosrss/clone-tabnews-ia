"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const CONFETTI_STYLE = {
  position: "fixed",
  inset: 0,
  pointerEvents: "none",
  zIndex: 50,
};

export default function ConfettiCelebration() {
  const [dimensions, setDimensions] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = null;

    function updateSize() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      setDimensions((prev) =>
        prev && prev.width === width && prev.height === height
          ? prev
          : { width, height },
      );
    }

    function handleResize() {
      if (frameId !== null) {
        return;
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        updateSize();
      });
    }

    updateSize();
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleComplete = useCallback(() => {
    setDone(true);
  }, []);

  if (!dimensions || done) {
    return null;
  }

  return (
    <Confetti
      width={dimensions.width}
      height={dimensions.height}
      recycle={false}
      numberOfPieces={300}
      onConfettiComplete={handleComplete}
      style={CONFETTI_STYLE}
    />
  );
}
