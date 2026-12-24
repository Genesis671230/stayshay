"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ShayChat = dynamic(() => import("./shay-chat").then((m) => m.ShayChat), { ssr: false });
const TeamHelp = dynamic(() => import("./team-help").then((m) => m.TeamHelp), { ssr: false });
const RideSheet = dynamic(() => import("./ride-sheet").then((m) => m.RideSheet), { ssr: false });
const RideOffer = dynamic(() => import("./ride-offer").then((m) => m.RideOffer), { ssr: false });
const DealAlerts = dynamic(() => import("./deal-alerts").then((m) => m.DealAlerts), { ssr: false });
const GoogleOneTap = dynamic(() => import("./google-one-tap").then((m) => m.GoogleOneTap), { ssr: false });
const SignInNudge = dynamic(() => import("./signin-nudge").then((m) => m.SignInNudge), { ssr: false });

/**
 * Everything that floats over a page, loaded after the page itself is ready to use. A tap on Help or Ask Shay before
 * that brings it in at once (lib/shay-bus.ts keeps the request until the panel is there).
 */
export function Late() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (on) return;
    const go = () => setOn(true);
    let idle: ReturnType<typeof setTimeout>;
    const later = () => {
      idle = setTimeout(go, 1500);
    };
    window.addEventListener("panels:load", go);
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later);
    return () => {
      clearTimeout(idle);
      window.removeEventListener("panels:load", go);
      window.removeEventListener("load", later);
    };
  }, [on]);
  if (!on) return null;
  return (
    <>
      <ShayChat launcher={false} />
      <TeamHelp />
      <RideSheet />
      <RideOffer />
      <DealAlerts />
      <GoogleOneTap />
      <SignInNudge />
    </>
  );
}
