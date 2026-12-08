"use client";

import { useState, useEffect } from "react";

export interface LegacyPhoneSignals {
  ua: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
  gpuRenderer?: string | null;
  reducedMotion?: boolean;
}

const OLD_ANDROID_RE = /Android\s+[1-9](?:\.|\s|;|$)/i;
const OLD_IOS_RE = /(?:iPhone|CPU)\s+OS\s+(?:[1-9]|1[0-5])_/i;
const APPLE_MOBILE_RE = /iPhone|iPod|iPad/i;
const WEAK_GPU_RE =
  /swiftshader|llvmpipe|softpipe|software|adreno[^0-9]*[2345]\d{2}\b|mali-4\d{2}\b|mali-t[678]\d{2}\b|mali-g31\b|powervr\s*(?:sgx|ge8)/i;

/**
 * Evaluates conservative mobile hardware/OS signals so modern phones keep Liquid Glass
 * while genuinely old/low-end phones fall back to the lightweight solid UI.
 */
export function isLegacyPhoneHardware(signals: LegacyPhoneSignals): boolean {
  if (signals.reducedMotion || signals.saveData) return true;

  if (OLD_ANDROID_RE.test(signals.ua) || OLD_IOS_RE.test(signals.ua)) {
    return true;
  }

  if (typeof signals.deviceMemory === "number" && signals.deviceMemory <= 3) {
    return true;
  }

  const cores = signals.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0) {
    // WebKit/Safari on modern iPhones can clamp concurrency to 4; only treat <=2 as old on iOS.
    const coreThreshold = APPLE_MOBILE_RE.test(signals.ua) ? 2 : 4;
    if (cores <= coreThreshold) return true;
  }

  if (signals.gpuRenderer && WEAK_GPU_RE.test(signals.gpuRenderer)) {
    return true;
  }

  return false;
}

let cachedGpuRenderer: string | null | undefined;

function readWebGlRenderer(): string | null {
  if (cachedGpuRenderer !== undefined) return cachedGpuRenderer;
  cachedGpuRenderer = null;
  if (typeof document === "undefined") return null;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl") as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
    if (!gl) return null;

    const debugExt = gl.getExtension("WEBGL_debug_renderer_info");
    if (debugExt) {
      const renderer = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
      if (typeof renderer === "string") {
        cachedGpuRenderer = renderer;
      }
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cachedGpuRenderer = null;
  }

  return cachedGpuRenderer;
}

/**
 * useIsPhone detects client mobile/phone environment and toggles '.is-phone'
 * (plus '.is-legacy-phone' on old/low-end mobile hardware) on documentElement.
 */
export function useIsPhone(): boolean {
  const [isPhone, setIsPhone] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const ua = navigator.userAgent || "";
    const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
    return (isMobileUA && window.innerWidth <= 768) || window.innerWidth <= 768;
  });

  useEffect(() => {
    const motionMql = window.matchMedia("(prefers-reduced-motion: reduce)");

    const checkPhone = () => {
      const ua = navigator.userAgent || "";
      const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
      const isNarrowScreen = window.innerWidth <= 768;
      const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;

      const phoneDetected =
        (isMobileUA && isNarrowScreen) ||
        (isNarrowScreen && (hasTouch || window.matchMedia("(max-width: 768px)").matches));

      setIsPhone(phoneDetected);

      const root = document.documentElement;
      root.classList.toggle("is-phone", phoneDetected);

      if (!phoneDetected) {
        root.classList.remove("is-legacy-phone");
        return;
      }

      const nav = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };
      const legacyDetected = isLegacyPhoneHardware({
        ua,
        deviceMemory: nav.deviceMemory,
        hardwareConcurrency: navigator.hardwareConcurrency,
        saveData: nav.connection?.saveData === true,
        gpuRenderer: readWebGlRenderer(),
        reducedMotion: motionMql.matches,
      });

      root.classList.toggle("is-legacy-phone", legacyDetected);
    };

    checkPhone();

    window.addEventListener("resize", checkPhone);
    window.addEventListener("orientationchange", checkPhone);

    const widthMql = window.matchMedia("(max-width: 768px)");
    widthMql.addEventListener?.("change", checkPhone);
    motionMql.addEventListener?.("change", checkPhone);

    return () => {
      window.removeEventListener("resize", checkPhone);
      window.removeEventListener("orientationchange", checkPhone);
      widthMql.removeEventListener?.("change", checkPhone);
      motionMql.removeEventListener?.("change", checkPhone);
    };
  }, []);

  return isPhone;
}
