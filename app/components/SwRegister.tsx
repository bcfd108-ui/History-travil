"use client";

import { useEffect } from "react";

// Registers the service worker (public/sw.js) in production only.
// Installability is an enhancement: any failure is swallowed so the
// worker can never break a page.
export default function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
