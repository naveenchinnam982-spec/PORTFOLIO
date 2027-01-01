"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
} from "lucide-react";
import { CONTACT_CONTENT, SITE_METADATA } from "@/data/content";
import {
  OWNER_EMAIL,
  notifyPortfolioEvent,
  sendQuickMessage,
} from "@/lib/notifyOwner";
import { SelectionTarget } from "./SelectionTarget";
import { useSwarm } from "./SwarmContext";

const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  OWNER_EMAIL
)}&su=${encodeURIComponent("Hello Naveen — From your Portfolio")}`;

const FEATURED_SOCIALS = [
  {
    id: "email",
    title: "Email",
    subtitle: OWNER_EMAIL,
    actionText: "Send me an email",
    href: `mailto:${OWNER_EMAIL}`,
    external: false,
    iconColor: "text-accent",
    iconBg: "bg-accent/12 border-accent/25",
    hoverBorder: "hover:border-accent/55",
    linkColor: "text-accent",
    icon: Mail,
  },
  {
    id: "github",
    title: "GitHub",
    subtitle: "Explore my repositories",
    actionText: "View my GitHub profile",
    href: "https://github.com/naveenchinnam982-spec",
    external: true,
    iconColor: "text-[#818CF8]",
    iconBg: "bg-[#818CF8]/12 border-[#818CF8]/25",
    hoverBorder: "hover:border-[#818CF8]/55",
    linkColor: "text-[#818CF8]",
    icon: Github,
  },
  {
    id: "linkedin",
    title: "LinkedIn",
    subtitle: "Connect with me professionally",
    actionText: "Connect on LinkedIn",
    href: "https://www.linkedin.com/in/chinnam-naveen-6b6813425",
    external: true,
    iconColor: "text-[#38BDF8]",
    iconBg: "bg-[#38BDF8]/12 border-[#38BDF8]/25",
    hoverBorder: "hover:border-[#38BDF8]/55",
    linkColor: "text-[#38BDF8]",
    icon: Linkedin,
  },
  {
    id: "instagram",
    title: "Instagram",
    subtitle: "Follow @Missyouyour6",
    actionText: "Follow on Instagram",
    href: "https://www.instagram.com/Missyouyour6/",
    external: true,
    iconColor: "text-[#F472B6]",
    iconBg: "bg-[#F472B6]/12 border-[#F472B6]/25",
    hoverBorder: "hover:border-[#F472B6]/55",
    linkColor: "text-[#F472B6]",
    icon: Instagram,
  },
];

const DIRECT_CONTACTS = [
  {
    id: "email",
    label: "EMAIL",
    value: OWNER_EMAIL,
    href: `mailto:${OWNER_EMAIL}`,
    external: false,
    icon: Mail,
  },
  {
    id: "gmail",
    label: "GMAIL",
    value: "Open Gmail compose",
    href: GMAIL_COMPOSE_URL,
    external: true,
    icon: Send,
  },
  {
    id: "phone",
    label: "PHONE",
    value: "+91 77805 06327",
    href: "tel:+917780506327",
    external: false,
    icon: Phone,
  },
  {
    id: "whatsapp",
    label: "WHATSAPP",
    value: "Chat on WhatsApp",
    href: "https://wa.me/917780506327",
    external: true,
    icon: MessageCircle,
  },
];

export function Contact() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { setContactFocused, replayIntroVideo } = useSwarm();

  const [copied, setCopied] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderContact, setSenderContact] = useState("");
  const [senderMessage, setSenderMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<null | {
    ok: boolean;
    text: string;
  }>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        setContactFocused(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      setContactFocused(false);
    };
  }, [setContactFocused]);

  const handleCopyEmail = async () => {
    notifyPortfolioEvent("Copied Email Address", OWNER_EMAIL);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(OWNER_EMAIL);
      } else {
        throw new Error("clipboard fallback");
      }
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = OWNER_EMAIL;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        // ignore copy errors
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleQuickSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!senderName.trim() || !senderContact.trim() || !senderMessage.trim()) {
      setSendResult({
        ok: false,
        text: "Please fill in your name, email/phone, and message.",
      });
      return;
    }

    setSending(true);
    setSendResult(null);
    const res = await sendQuickMessage({
      name: senderName.trim(),
      contact: senderContact.trim(),
      message: senderMessage.trim(),
    });
    setSending(false);

    if (res.ok) {
      setSendResult({
        ok: true,
        text: "Message sent to Naveen's email! Thank you for reaching out.",
      });
      setSenderName("");
      setSenderContact("");
      setSenderMessage("");
    } else {
      setSendResult({
        ok: false,
        text:
          res.error ||
          "Could not send right now. Please tap Gmail or Copy Email.",
      });
    }
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="relative mx-auto w-full max-w-[1440px] border-t border-cream/10 px-5 pb-28 pt-20 sm:px-8 sm:pb-32 sm:pt-32 md:px-12 lg:px-16"
    >
      {/* Top heading + direct buttons + orbiting email CTA */}
      <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SelectionTarget label="Copy · eyebrow" revealDurationMs={750}>
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              {CONTACT_CONTENT.eyebrow}
            </span>
          </SelectionTarget>

          <SelectionTarget
            label="Typeset · display"
            delayMs={100}
            revealDurationMs={1050}
            className="mt-3"
          >
            <h2 className="font-display text-[clamp(2.9rem,6vw,4.75rem)] uppercase leading-[0.88] tracking-[-0.015em]">
              <span className="block text-cream">
                {CONTACT_CONTENT.headlineTop}
              </span>
              <span className="block text-accent">
                {CONTACT_CONTENT.headlineBottom}
              </span>
            </h2>
          </SelectionTarget>

          <p className="mt-4 max-w-md font-sans text-sm leading-relaxed text-muted sm:text-[15px]">
            {CONTACT_CONTENT.subtitle}
          </p>

          {/* Direct contact button row — Email, Gmail (mobile-safe web compose), Phone, WhatsApp, Copy */}
          <div className="relative z-30 mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            {DIRECT_CONTACTS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    notifyPortfolioEvent(
                      `Clicked ${item.label} button`,
                      item.href
                    );
                  }}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`group inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] transition active:scale-[0.98] sm:gap-2 sm:px-4 sm:tracking-[0.14em] ${
                    item.id === "email"
                      ? "bg-accent text-canvas hover:brightness-110"
                      : "border border-cream/15 bg-surface/80 text-cream hover:border-accent hover:text-accent"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.id === "email" ? "EMAIL ME" : item.label}</span>
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              );
            })}

            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-surface/80 px-3.5 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cream transition hover:border-accent hover:text-accent active:scale-[0.98] sm:px-4"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                  <span className="text-[#4ADE80]">COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>COPY EMAIL</span>
                </>
              )}
            </button>
          </div>

          <div className="relative z-30 mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.06em] text-muted">
            <span className="break-all">{CONTACT_CONTENT.links[0].value}</span>
            <span aria-hidden="true">·</span>
            <span>{CONTACT_CONTENT.links[1].value}</span>
            <button
              type="button"
              onClick={() => setFormOpen((v) => !v)}
              className="font-semibold uppercase tracking-[0.12em] text-accent underline-offset-4 hover:underline"
            >
              {formOpen ? "HIDE MESSAGE FORM" : "SEND MESSAGE HERE"}
            </button>
          </div>

          {/* Mobile-friendly in-page Quick Message form (no Mail app required!) */}
          {formOpen && (
            <form
              onSubmit={handleQuickSubmit}
              className="relative z-30 mt-5 rounded-[14px] border border-cream/15 bg-surface/90 p-4 shadow-[0_14px_40px_rgba(0,0,0,0.28)] sm:p-5"
            >
              <p className="mb-3 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
                DIRECT MESSAGE → {OWNER_EMAIL}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  name="name"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-[8px] border border-cream/15 bg-canvas px-3 py-2.5 font-sans text-sm text-cream placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
                <input
                  type="text"
                  name="contact"
                  required
                  value={senderContact}
                  onChange={(e) => setSenderContact(e.target.value)}
                  placeholder="Your email or phone"
                  className="w-full rounded-[8px] border border-cream/15 bg-canvas px-3 py-2.5 font-sans text-sm text-cream placeholder:text-muted/70 focus:border-accent focus:outline-none"
                />
              </div>
              <textarea
                name="message"
                required
                rows={3}
                value={senderMessage}
                onChange={(e) => setSenderMessage(e.target.value)}
                placeholder="Write your message for Naveen..."
                className="mt-3 w-full resize-none rounded-[8px] border border-cream/15 bg-canvas px-3 py-2.5 font-sans text-sm text-cream placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-canvas transition hover:brightness-110 disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sending ? "SENDING..." : "SEND MESSAGE"}</span>
                </button>
                <a
                  href={GMAIL_COMPOSE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    notifyPortfolioEvent("Clicked Gmail Fallback", GMAIL_COMPOSE_URL)
                  }
                  className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-cream/75 underline-offset-4 hover:text-accent hover:underline"
                >
                  OPEN IN GMAIL ↗
                </a>
              </div>
              {sendResult && (
                <p
                  role="status"
                  className={`mt-3 font-sans text-xs ${
                    sendResult.ok ? "text-[#4ADE80]" : "text-accent"
                  }`}
                >
                  {sendResult.text}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Round red ↗ email CTA (swarm gathers around it at the finale) */}
        <div className="flex items-center justify-start lg:col-span-5 lg:justify-end">
          <a
            id="contact-orbit-cta"
            href={CONTACT_CONTENT.emailHref}
            onClick={() => {
              notifyPortfolioEvent(
                "Clicked Round Email Button",
                CONTACT_CONTENT.emailHref
              );
            }}
            aria-label="Send an email to Naveen Chinnam"
            className="group relative z-30 flex h-20 w-20 items-center justify-center rounded-full bg-accent text-canvas shadow-[0_0_45px_rgba(232,69,44,0.42)] transition duration-300 hover:scale-105 hover:brightness-110 active:scale-95 sm:h-28 sm:w-28"
          >
            <ArrowUpRight className="h-8 w-8 stroke-[2.2] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 sm:h-10 sm:w-10" />
          </a>
        </div>
      </div>

      {/* Signature 4-card realistic contact suite: Email | GitHub | LinkedIn | Instagram */}
      <div className="relative z-30 mt-12 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {FEATURED_SOCIALS.map((social) => {
          const Icon = social.icon;
          return (
            <a
              key={social.id}
              href={social.href}
              onClick={() => {
                notifyPortfolioEvent(
                  `Clicked ${social.title} Card`,
                  social.href
                );
              }}
              {...(social.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className={`group flex flex-col justify-between rounded-[18px] border border-cream/10 bg-[#14131A]/90 p-5 shadow-[0_14px_40px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 sm:p-6 ${social.hoverBorder}`}
            >
              <div>
                {/* Icon square + external-link circle */}
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-[14px] border transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${social.iconBg} ${social.iconColor}`}
                  >
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/12 bg-canvas/50 text-muted transition group-hover:border-cream/30 group-hover:text-cream">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </div>

                {/* Title & subtitle */}
                <h3 className="mt-5 font-sans text-lg font-bold tracking-[-0.015em] text-cream sm:mt-6 sm:text-xl">
                  {social.title}
                </h3>
                <p className="mt-1.5 break-all font-sans text-sm text-muted">
                  {social.subtitle}
                </p>
              </div>

              {/* Hairline divider + colored action link */}
              <div className="mt-5 flex items-center justify-between border-t border-cream/10 pt-4 sm:mt-6">
                <span
                  className={`font-sans text-sm font-semibold ${social.linkColor}`}
                >
                  {social.actionText}
                </span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 ${social.linkColor}`}
                />
              </div>
            </a>
          );
        })}
      </div>

      {/* Minimal footer with Replay Intro button */}
      <div
        id="site-footer"
        className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:mt-16 sm:flex-row"
      >
        <span className="text-center sm:text-left">
          {SITE_METADATA.footerText}
        </span>
        <button
          type="button"
          onClick={replayIntroVideo}
          className="relative z-30 inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1 text-[9.5px] text-cream/80 transition hover:border-accent hover:text-accent"
        >
          <RotateCcw className="h-3 w-3" />
          <span>REPLAY INTRO</span>
        </button>
      </div>
    </footer>
  );
}
