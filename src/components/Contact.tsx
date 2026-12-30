import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageSquareText,
  Phone,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ContactChannel, ContactChannelId } from '../hooks/useContactLinks';
import { useContactLinks } from '../hooks/useContactLinks';
import {
  GitHubBrandIcon,
  GmailBrandIcon,
  LinkedInBrandIcon,
  WhatsAppBrandIcon,
} from './Icons';
import { APPLE_EASE, SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';

function ChannelVectorIcon({ id }: { id: ContactChannelId }) {
  switch (id) {
    case 'email':
      return <GmailBrandIcon className="h-[22px] w-[22px]" />;
    case 'whatsapp':
      return <WhatsAppBrandIcon className="h-[22px] w-[22px]" />;
    case 'phone':
      return (
        <Phone
          className="h-[20px] w-[20px] text-[var(--accent-ink)]"
          strokeWidth={2}
        />
      );
    case 'linkedin':
      return <LinkedInBrandIcon className="h-[22px] w-[22px]" />;
    case 'github':
      return (
        <GitHubBrandIcon className="h-[22px] w-[22px] text-[var(--text-primary)]" />
      );
  }
}

export function Contact() {
  const { form, channels } = useContactLinks();
  const [emailMenuOpen, setEmailMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [ripples, setRipples] = useState<Partial<Record<ContactChannelId, number>>>({});
  const emailWrapRef = useRef<HTMLDivElement>(null);
  const closeFormBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  const triggerRipple = useCallback((id: ContactChannelId) => {
    setRipples((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, []);

  const closeEmailMenu = useCallback(() => setEmailMenuOpen(false), []);
  const closeFormModal = useCallback(() => setFormModalOpen(false), []);

  useEffect(() => {
    if (!emailMenuOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (
        emailWrapRef.current &&
        !emailWrapRef.current.contains(event.target as Node)
      ) {
        closeEmailMenu();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeEmailMenu();
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [emailMenuOpen, closeEmailMenu]);

  useEffect(() => {
    if (!formModalOpen) return;

    const { body, documentElement } = document;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const focusTimer = window.setTimeout(() => {
      closeFormBtnRef.current?.focus({ preventScroll: true });
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeFormModal();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [formModalOpen, closeFormModal]);

  const handleCopyEmail = useCallback(async (value?: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, []);

  const renderTileRipple = (id: ContactChannelId) => {
    const key = ripples[id] ?? 0;
    if (prefersReduced || key === 0) return null;

    return (
      <motion.span
        key={key}
        aria-hidden="true"
        initial={{ scale: 0.25, opacity: 0.55 }}
        animate={{ scale: 2.1, opacity: 0 }}
        transition={{ duration: 0.48, ease: APPLE_EASE }}
        className="pointer-events-none absolute inset-0 rounded-full bg-[#7DD3FC]/40"
      />
    );
  };

  const renderChannelTile = (channel: ContactChannel) => {
    if (channel.id === 'email') {
      return (
        <StaggerItem key={channel.id} yOffset={14}>
          <div ref={emailWrapRef} className="relative">
            <motion.button
              type="button"
              onClick={() => {
                triggerRipple('email');
                setEmailMenuOpen((prev) => !prev);
              }}
              aria-label={channel.ariaLabel}
              aria-expanded={emailMenuOpen}
              aria-haspopup="menu"
              title={channel.ariaLabel}
              whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
              whileTap={prefersReduced ? undefined : { scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 460, damping: 22 }}
              className="dock-icon-tile relative flex h-12 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-[16px] sm:h-[52px] sm:w-[52px] sm:rounded-[18px]"
            >
              {renderTileRipple('email')}
              <span className="relative z-10 flex items-center justify-center">
                <ChannelVectorIcon id="email" />
              </span>
            </motion.button>

            <AnimatePresence>
              {emailMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Email options"
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 12, scale: 0.9 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 8, scale: 0.92 }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 460,
                    damping: 26,
                  }}
                  className="liquid-glass-dock absolute bottom-[calc(100%+14px)] left-0 z-30 flex min-w-[192px] origin-bottom-left flex-col gap-1 rounded-[18px] p-1.5"
                >
                  {channel.webComposeHref && (
                    <motion.a
                      role="menuitem"
                      href={channel.webComposeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeEmailMenu}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      className="flex items-center justify-between gap-3 rounded-[12px] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <span className="flex items-center gap-2">
                        <GmailBrandIcon className="h-4 w-4 shrink-0" />
                        <span>Open in Gmail</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                    </motion.a>
                  )}

                  <motion.a
                    role="menuitem"
                    href={channel.href}
                    onClick={closeEmailMenu}
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    className="flex items-center gap-2 rounded-[12px] px-3 py-2 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
                    <span>Default Mail App</span>
                  </motion.a>

                  {channel.copyValue && (
                    <motion.button
                      role="menuitem"
                      type="button"
                      onClick={() => handleCopyEmail(channel.copyValue)}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[12px] px-3 py-2 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copied ? (
                          <motion.span
                            key="copied"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400"
                          >
                            <Check className="h-4 w-4 shrink-0" />
                            <span>Copied!</span>
                          </motion.span>
                        ) : (
                          <motion.span
                            key="copy"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.14 }}
                            className="flex items-center gap-2"
                          >
                            <Copy className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                            <span>Copy Address</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </StaggerItem>
      );
    }

    return (
      <StaggerItem key={channel.id} yOffset={14}>
        <motion.a
          href={channel.href}
          target={channel.external ? '_blank' : undefined}
          rel={channel.external ? 'noopener noreferrer' : undefined}
          aria-label={channel.ariaLabel}
          title={channel.ariaLabel}
          onClick={() => triggerRipple(channel.id)}
          whileHover={prefersReduced ? undefined : { y: -4, scale: 1.08 }}
          whileTap={prefersReduced ? undefined : { scale: 0.88 }}
          transition={{ type: 'spring', stiffness: 460, damping: 22 }}
          className="dock-icon-tile relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-[16px] sm:h-[52px] sm:w-[52px] sm:rounded-[18px]"
        >
          {renderTileRipple(channel.id)}
          <span className="relative z-10 flex items-center justify-center">
            <ChannelVectorIcon id={channel.id} />
          </span>
        </motion.a>
      </StaggerItem>
    );
  };

  return (
    <section
      id="contact"
      aria-label="Connect"
      className="contain-section relative scroll-mt-16 px-4 pt-16 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:px-8 md:pt-20 md:pb-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-center border-t border-[var(--border-subtle)] pt-14 md:pt-16">
          {/* Google Form Message Card */}
          {form && (
            <SectionReveal className="mb-10 w-full max-w-2xl">
              <div className="surface-card flex flex-col items-center justify-between gap-6 rounded-[26px] p-6 text-center sm:p-8 md:flex-row md:text-left">
                <div className="max-w-md space-y-2">
                  <div className="inline-flex items-center gap-2 text-[var(--accent-ink)]">
                    <MessageSquareText className="h-4 w-4" strokeWidth={2} />
                    <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] sm:text-[22px]">
                      {form.title}
                    </h2>
                  </div>
                  <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                    {form.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <motion.button
                    type="button"
                    onClick={() => setFormModalOpen(true)}
                    whileHover={prefersReduced ? undefined : { scale: 1.04, y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                    className="group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-5 text-[12.5px] font-semibold tracking-[0.02em] text-white transition-colors duration-200 hover:bg-[#232328] dark:bg-[#7DD3FC] dark:text-[#080B10] dark:hover:bg-[#A5E1FE]"
                  >
                    <span>Send Message</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5"
                      strokeWidth={2.3}
                    />
                  </motion.button>

                  <motion.a
                    href={form.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open message form in a new tab"
                    title="Open message form in a new tab"
                    whileHover={prefersReduced ? undefined : { scale: 1.08, y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                    className="glass-button flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent-ink)]"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={1.9} />
                  </motion.a>
                </div>
              </div>
            </SectionReveal>
          )}

          {/* Premium Icon-Only Liquid Glass Bottom Dock with Staggered Reveal */}
          <SectionReveal className="flex justify-center" yOffset={20} scaleFrom={0.94}>
            <div role="group" aria-label="Contact channels">
              <StaggerGroup
                stagger={0.055}
                delayChildren={0.08}
                className="liquid-glass-dock inline-flex items-center gap-2 rounded-[26px] px-2.5 py-2.5 sm:gap-3 sm:rounded-[30px] sm:px-3.5 sm:py-3"
              >
                {channels.map(renderChannelTile)}
              </StaggerGroup>
            </div>
          </SectionReveal>

          {/* Minimal Footer */}
          <footer className="mt-12 flex w-full flex-col items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-7 text-center sm:mt-14 sm:flex-row sm:text-left">
            <p className="text-[13px] text-[var(--text-secondary)]">
              © 2027 Abhay S. All rights reserved.
            </p>
            <p className="font-mono-tech text-[11px] text-[var(--text-tertiary)]">
              Thrikkakara, Kerala
            </p>
          </footer>
        </div>
      </div>

      {/* Lazy-loaded Embedded Google Form Modal with Spring Physics */}
      {typeof document !== 'undefined' &&
        form &&
        createPortal(
          <AnimatePresence>
            {formModalOpen && (
              <motion.div
                key="contact-form-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Send a Message – Abhay S"
                onClick={closeFormModal}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReduced ? 0.12 : 0.24,
                  ease: APPLE_EASE,
                }}
                style={{ backgroundColor: 'rgba(6, 10, 16, 0.72)' }}
                className="preview-scrim fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
              >
                <motion.div
                  onClick={(event) => event.stopPropagation()}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.91, y: 20 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, y: 12 }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.12 }
                      : {
                          type: 'spring',
                          stiffness: 340,
                          damping: 28,
                          mass: 0.85,
                        }
                  }
                  className="flex h-[min(86svh,720px)] w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[0_32px_84px_-20px_rgba(0,0,0,0.65)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <MessageSquareText className="h-4 w-4 text-[var(--accent-ink)]" />
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        Send a Message — Abhay S
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <motion.a
                        href={form.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open form in new tab"
                        title="Open in new tab"
                        whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </motion.a>
                      <motion.button
                        ref={closeFormBtnRef}
                        type="button"
                        onClick={closeFormModal}
                        aria-label="Close message form"
                        whileTap={prefersReduced ? undefined : { scale: 0.88 }}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/10"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    </div>
                  </div>

                  <iframe
                    src={form.embedUrl}
                    title="Send a Message – Abhay S"
                    className="h-full w-full flex-1 border-0 bg-white"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
