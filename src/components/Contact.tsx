import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ContactChannel, ContactChannelId } from '../hooks/useContactLinks';
import { useContactLinks } from '../hooks/useContactLinks';
import {
  IconContactGitHub,
  IconContactLinkedIn,
  IconContactMail,
  IconContactMessage,
  IconContactPhone,
  IconOpticalArrow,
  IconOpticalCheck,
  IconOpticalClose,
  IconOpticalCopy,
  IconOpticalExternal,
} from './OpticalIcons';
import { APPLE_EASE, SectionReveal, StaggerGroup, StaggerItem } from './SectionReveal';
import { useOpticalInteraction } from './useOpticalInteraction';

function ChannelVectorIcon({ id }: { id: ContactChannelId }) {
  switch (id) {
    case 'email':
      return <IconContactMail className="h-[19px] w-[19px]" />;
    case 'whatsapp':
      return <IconContactMessage className="h-[19px] w-[19px]" />;
    case 'phone':
      return <IconContactPhone className="h-[18px] w-[18px]" />;
    case 'linkedin':
      return <IconContactLinkedIn className="h-[18px] w-[18px]" />;
    case 'github':
      return <IconContactGitHub className="h-[19px] w-[19px]" />;
  }
}

export function Contact() {
  const { form, channels } = useContactLinks();
  const emailChannel = channels.find((c) => c.id === 'email');

  const [emailMenuOpen, setEmailMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [formModalOpen, setFormModalOpen] = useState(false);

  // Seamless inline message composer state (opens real mailto / Gmail draft using real contact config)
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const emailWrapRef = useRef<HTMLDivElement>(null);
  const closeFormBtnRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const paneGlass = useOpticalInteraction<HTMLDivElement>();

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

  const copyText = useCallback(async (value: string) => {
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
  }, []);

  const handleCopyEmail = useCallback(
    async (value?: string) => {
      if (!value) return;
      await copyText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    },
    [copyText],
  );

  const buildSubjectAndBody = () => {
    const cleanName = senderName.trim() || 'Visitor';
    const cleanEmail = senderEmail.trim();
    const subject = `Portfolio Inquiry from ${cleanName}`;
    const bodyLines = [
      messageBody.trim(),
      '',
      '—',
      `From: ${cleanName}${cleanEmail ? ` (${cleanEmail})` : ''}`,
    ];
    return { subject, body: bodyLines.join('\n') };
  };

  const handleSendSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!messageBody.trim()) {
      setFormNotice('Please enter a short message first.');
      return;
    }

    const toAddress = emailChannel?.copyValue;
    if (!toAddress) {
      if (form) setFormModalOpen(true);
      return;
    }

    const { subject, body } = buildSubjectAndBody();
    const mailtoUrl = `mailto:${encodeURIComponent(toAddress)}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    setFormNotice('Draft prepared in your default mail app.');
    window.location.href = mailtoUrl;
  };

  const gmailDraftHref = (() => {
    const toAddress = emailChannel?.copyValue;
    if (!toAddress) return null;
    const { subject, body } = buildSubjectAndBody();
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      toAddress,
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  })();

  const handleCopyDraft = async () => {
    if (!messageBody.trim()) {
      setFormNotice('Nothing to copy yet — write a message first.');
      return;
    }
    const { subject, body } = buildSubjectAndBody();
    await copyText(`${subject}\n\n${body}`);
    setCopiedDraft(true);
    setFormNotice('Draft copied to clipboard.');
    window.setTimeout(() => setCopiedDraft(false), 1800);
  };

  const renderChannelTile = (channel: ContactChannel) => {
    if (channel.id === 'email') {
      return (
        <StaggerItem key={channel.id} yOffset={10}>
          <div ref={emailWrapRef} className="relative">
            <motion.button
              type="button"
              onClick={() => setEmailMenuOpen((prev) => !prev)}
              aria-label={channel.ariaLabel}
              aria-expanded={emailMenuOpen}
              aria-haspopup="menu"
              title={channel.ariaLabel}
              whileHover={prefersReduced ? undefined : { y: -2.5, scale: 1.06 }}
              whileTap={prefersReduced ? undefined : { scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="lens-droplet h-11 w-11 cursor-pointer rounded-full text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)]"
            >
              <ChannelVectorIcon id="email" />
            </motion.button>

            <AnimatePresence>
              {emailMenuOpen && (
                <motion.div
                  role="menu"
                  aria-label="Email options"
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.92 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, scale: 0.94 }
                  }
                  transition={{ type: 'spring', stiffness: 440, damping: 26 }}
                  className="lens-glass absolute bottom-[calc(100%+12px)] left-1/2 z-30 flex min-w-[196px] max-w-[calc(100vw-32px)] -translate-x-1/2 origin-bottom flex-col gap-1 rounded-[20px] p-1.5 sm:left-0 sm:translate-x-0 sm:origin-bottom-left"
                >
                  <span className="lens-refract-ring" aria-hidden="true" />

                  {channel.webComposeHref && (
                    <a
                      role="menuitem"
                      href={channel.webComposeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={closeEmailMenu}
                      className="relative z-10 flex items-center justify-between gap-3 rounded-[14px] px-3 py-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--droplet-fill)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <IconContactMail className="h-4 w-4 shrink-0 text-[var(--accent-ink)]" />
                        <span>Open in Gmail</span>
                      </span>
                      <IconOpticalArrow className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                    </a>
                  )}

                  <a
                    role="menuitem"
                    href={channel.href}
                    onClick={closeEmailMenu}
                    className="relative z-10 flex items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--droplet-fill)]"
                  >
                    <IconContactMail className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                    <span>Default Mail App</span>
                  </a>

                  {channel.copyValue && (
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => handleCopyEmail(channel.copyValue)}
                      className="relative z-10 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--droplet-fill)]"
                    >
                      {copied ? (
                        <>
                          <IconOpticalCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Copied
                          </span>
                        </>
                      ) : (
                        <>
                          <IconOpticalCopy className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
                          <span>Copy Address</span>
                        </>
                      )}
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </StaggerItem>
      );
    }

    return (
      <StaggerItem key={channel.id} yOffset={10}>
        <motion.a
          href={channel.href}
          target={channel.external ? '_blank' : undefined}
          rel={channel.external ? 'noopener noreferrer' : undefined}
          aria-label={channel.ariaLabel}
          title={channel.ariaLabel}
          whileHover={prefersReduced ? undefined : { y: -2.5, scale: 1.06 }}
          whileTap={prefersReduced ? undefined : { scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="lens-droplet h-11 w-11 rounded-full text-[var(--text-primary)] transition-colors hover:text-[var(--accent-ink)]"
        >
          <ChannelVectorIcon id={channel.id} />
        </motion.a>
      </StaggerItem>
    );
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="contain-section relative scroll-mt-16 px-4 pt-16 pb-[calc(6.75rem+env(safe-area-inset-bottom))] sm:px-8 md:pt-24 md:pb-28 lg:px-10"
    >
      <div className="mx-auto max-w-5xl">
        {/* Quiet Apple-style editorial opener */}
        <SectionReveal className="mb-10 flex flex-col justify-between gap-3 border-t border-[var(--border-subtle)] pt-12 sm:flex-row sm:items-end md:mb-12 md:pt-16">
          <div>
            <p className="text-[12.5px] font-medium tracking-[0.02em] text-[var(--accent-ink)]">
              Connect
            </p>
            <h2
              id="contact-heading"
              style={{ textWrap: 'balance' }}
              className="mt-2 text-[clamp(1.9rem,4vw,2.85rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-[var(--text-primary)]"
            >
              Get in Touch
            </h2>
          </div>
          <p className="max-w-xs text-[13.5px] leading-relaxed text-[var(--text-tertiary)] sm:text-right">
            Research inquiries, collaborations, and dialogue
          </p>
        </SectionReveal>

        {/* High-Contrast Frosted Glass Contact Pane with Seamless Form Inputs */}
        <SectionReveal>
          <div
            className="apple-glass-pane relative overflow-hidden rounded-[28px] p-6 sm:rounded-[34px] sm:p-9 lg:p-11"
            {...paneGlass.handlers}
          >
            <span className="lens-refract-ring" aria-hidden="true" />
            <span className="lens-specular" aria-hidden="true" />

            <div className="relative z-10 grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-12">
              {/* Left Column: Direct Details, Google Form Shortcut & Monochrome Droplet Dock */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="lens-droplet h-9 w-9 shrink-0 rounded-full text-[var(--accent-ink)]">
                      <IconContactMessage className="h-[16px] w-[16px]" />
                    </span>
                    <h3 className="text-[22px] font-semibold tracking-[-0.024em] text-[var(--text-primary)] sm:text-[24px]">
                      {form?.title ?? 'Send a Message'}
                    </h3>
                  </div>

                  <p className="text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
                    {form?.description ??
                      'Write a note directly here to open a prepared email draft, or reach out through any of the channels below.'}
                  </p>

                  {emailChannel?.copyValue && (
                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(emailChannel.copyValue)}
                        className="research-preview-btn inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 font-mono-tech text-[12px] font-medium text-[var(--text-primary)]"
                      >
                        {copied ? (
                          <>
                            <IconOpticalCheck className="h-3.5 w-3.5 text-emerald-500" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <IconOpticalCopy className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                            <span className="truncate">{emailChannel.copyValue}</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Direct Channel Glass Droplet Strip + External Google Form Modal Trigger */}
                <div className="space-y-4 border-t border-[var(--border-subtle)] pt-6">
                  <div role="group" aria-label="Contact channels">
                    <StaggerGroup
                      stagger={0.045}
                      delayChildren={0.04}
                      className="flex flex-wrap items-center gap-2.5"
                    >
                      {channels.map(renderChannelTile)}
                    </StaggerGroup>
                  </div>

                  {form && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setFormModalOpen(true)}
                        className="group inline-flex cursor-pointer items-center gap-1.5 border-b border-[var(--border-strong)] pb-0.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
                      >
                        <span>Open Embedded Google Form</span>
                        <IconOpticalExternal className="h-3.5 w-3.5 text-[var(--accent-ink)]" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Seamless Frosted Glass Message Composer */}
              <form
                onSubmit={handleSendSubmit}
                className="flex flex-col justify-between gap-4 lg:col-span-7"
                noValidate
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="pl-1 text-[12px] font-medium tracking-[0.01em] text-[var(--text-secondary)]">
                      Name
                    </span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={senderName}
                      onChange={(e) => {
                        setSenderName(e.target.value);
                        if (formNotice) setFormNotice(null);
                      }}
                      placeholder="Your name"
                      className="glass-input h-12 px-4 text-[14.5px]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="pl-1 text-[12px] font-medium tracking-[0.01em] text-[var(--text-secondary)]">
                      Email
                    </span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      value={senderEmail}
                      onChange={(e) => {
                        setSenderEmail(e.target.value);
                        if (formNotice) setFormNotice(null);
                      }}
                      placeholder="you@example.com"
                      className="glass-input h-12 px-4 text-[14.5px]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5">
                  <span className="pl-1 text-[12px] font-medium tracking-[0.01em] text-[var(--text-secondary)]">
                    Message
                  </span>
                  <textarea
                    name="message"
                    rows={4}
                    required
                    value={messageBody}
                    onChange={(e) => {
                      setMessageBody(e.target.value);
                      if (formNotice) setFormNotice(null);
                    }}
                    placeholder="Share your research idea, collaboration note, or question…"
                    className="glass-input min-h-[132px] resize-y px-4 py-3.5 text-[14.5px] leading-[1.6]"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <motion.button
                      type="submit"
                      whileHover={prefersReduced ? undefined : { scale: 1.025, y: -1 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      className="lens-button group inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap"
                    >
                      <span>Send via Mail</span>
                      <IconOpticalArrow className="h-3.5 w-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                    </motion.button>

                    {gmailDraftHref && (
                      <motion.a
                        href={gmailDraftHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setFormNotice('Opened draft in Gmail.')}
                        whileHover={prefersReduced ? undefined : { scale: 1.025, y: -1 }}
                        whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="research-preview-btn inline-flex h-11 items-center gap-2 rounded-full px-4 text-[13px] font-medium whitespace-nowrap text-[var(--text-primary)]"
                      >
                        <IconContactMail className="h-4 w-4 text-[var(--accent-ink)]" />
                        <span>Gmail</span>
                      </motion.a>
                    )}

                    <motion.button
                      type="button"
                      onClick={handleCopyDraft}
                      whileHover={prefersReduced ? undefined : { scale: 1.025 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                      aria-label="Copy message draft"
                      title="Copy draft"
                      className="lens-droplet h-11 w-11 shrink-0 cursor-pointer rounded-full text-[var(--text-primary)] hover:text-[var(--accent-ink)]"
                    >
                      {copiedDraft ? (
                        <IconOpticalCheck className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <IconOpticalCopy className="h-4 w-4" />
                      )}
                    </motion.button>
                  </div>

                  {formNotice && (
                    <p
                      role="status"
                      aria-live="polite"
                      className="text-[12.5px] font-medium text-[var(--accent-ink)]"
                    >
                      {formNotice}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </SectionReveal>

        {/* Minimal Footer */}
        <footer className="mt-10 flex w-full flex-col items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-[13px] text-[var(--text-secondary)]">
            © 2027 Abhay S. All rights reserved.
          </p>
          <p className="font-mono-tech text-[11px] text-[var(--text-tertiary)]">
            Thrikkakara, Kerala
          </p>
        </footer>
      </div>

      {/* Frosted Glass Embedded Google Form Modal */}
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
                style={{ backgroundColor: 'rgba(6, 9, 14, 0.76)' }}
                className="preview-scrim fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
              >
                <motion.div
                  onClick={(event) => event.stopPropagation()}
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.92, y: 18 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.95, y: 10 }
                  }
                  transition={
                    prefersReduced
                      ? { duration: 0.12 }
                      : {
                          type: 'spring',
                          stiffness: 330,
                          damping: 28,
                          mass: 0.85,
                        }
                  }
                  className="apple-glass-pane relative flex h-[min(86svh,720px)] w-full max-w-[680px] flex-col overflow-hidden rounded-[26px] sm:rounded-[30px]"
                >
                  <span className="lens-refract-ring" aria-hidden="true" />

                  <div className="relative z-10 flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="lens-droplet h-7 w-7 rounded-full text-[var(--accent-ink)]">
                        <IconContactMessage className="h-[14px] w-[14px]" />
                      </span>
                      <span className="text-[14px] font-semibold text-[var(--text-primary)]">
                        Send a Message — Abhay S
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={form.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open form in new tab"
                        title="Open in new tab"
                        className="lens-droplet h-8 w-8 rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <IconOpticalExternal className="h-3.5 w-3.5" />
                      </a>
                      <button
                        ref={closeFormBtnRef}
                        type="button"
                        onClick={closeFormModal}
                        aria-label="Close message form"
                        className="lens-droplet h-8 w-8 cursor-pointer rounded-full text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <IconOpticalClose className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <iframe
                    src={form.embedUrl}
                    title="Send a Message – Abhay S"
                    className="relative z-10 h-full w-full flex-1 border-0 bg-white"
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
