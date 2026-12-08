"use client";

import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { useIsPhone } from "@/lib/useIsPhone";

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const isPhone = useIsPhone();

  useEffect(() => {
    let rafId = 0;
    const updateVisibility = () => {
      rafId = 0;
      const shouldShow = window.scrollY > 320;
      setIsVisible((prev) => (prev === shouldShow ? prev : shouldShow));
    };

    const toggleVisibility = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateVisibility);
      }
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    updateVisibility();

    return () => {
      window.removeEventListener("scroll", toggleVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`fixed ${
        isPhone
          ? "bottom-16 right-3 w-10 h-10"
          : "bottom-20 right-5 w-11 h-11 hover:scale-110"
      } z-40 rounded-full flex items-center justify-center liquid-glass-elevated border text-indigo-600 dark:text-indigo-400 hover:border-[var(--accent)] active:scale-90 transition-all duration-200 animate-fadeIn group`}
      aria-label="Scroll to top"
      title="Scroll to top"
    >
      <ArrowUp className={`${isPhone ? "w-4 h-4" : "w-5 h-5"} group-hover:-translate-y-0.5 transition-transform`} />
    </button>
  );
}
