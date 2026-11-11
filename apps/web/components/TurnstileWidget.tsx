"use client";
import { useEffect, useRef } from "react";

export default function TurnstileWidget({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    if (!ref.current || mounted.current) return;
    mounted.current = true;

    const render = () => {
      const w = window as unknown as {
        turnstile?: { render: (el: HTMLElement, opts: object) => void };
      };
      if (!w.turnstile || !ref.current) return;
      w.turnstile.render(ref.current, {
        sitekey: siteKey,
        callback: (token: string) => onToken(token),
        "expired-callback": () => onToken(""),
      });
    };

    let s = document.getElementById("cf-turnstile-script") as HTMLScriptElement | null;
    if (!s) {
      s = document.createElement("script");
      s.id = "cf-turnstile-script";
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = render;
      document.head.appendChild(s);
    } else {
      render();
    }
  }, [siteKey, onToken]);

  return <div ref={ref} />;
}
