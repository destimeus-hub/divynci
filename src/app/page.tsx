"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowRight, Check, ChevronRight } from "lucide-react";

const SCENES = [
  {
    id: "01",
    label: "Scene 01 — Discovery",
    title: "Discovery",
    body: "Sara sees a product from Noor, a small brand she hasn’t bought from before. Instead of guessing from comments alone, she taps Noor’s DIVYNCI badge to check its verified record.",
  },
  {
    id: "02",
    label: "Scene 02 — Protection Behind the Promise",
    title: "Protection Behind the Promise",
    body: "Because Noor is backed by DIVYNCI’s trust system, Sara has clear protection when ordering rather than stepping into the dark with an unknown seller.",
  },
  {
    id: "03",
    label: "Scene 03 — Lasting Trust",
    title: "Lasting Trust",
    body: "The order arrives as promised. Noor keeps the customer relationship and builds a verifiable track record; Sara buys again without hesitation.",
  },
];

const CATEGORIES = ["Perfume", "Beauty", "Fashion", "Gifts", "Snacks", "Other"];
const ORDER_VOLUMES = ["Under 50", "50–200", "200–500", "500+"];

export default function PreBookingPage() {
  const [activeScene, setActiveScene] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refCode, setRefCode] = useState("");

  const [formData, setFormData] = useState({
    brandName: "",
    yourName: "",
    handleOrUrl: "",
    category: "Perfume",
    monthlyOrders: "Under 50",
    whatsapp: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = "DVN-" + Math.floor(1000 + Math.random() * 9000);
    setRefCode(code);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#193A2A] selection:bg-[#193A2A] selection:text-[#FAF8F2]">
      {/* ── MINIMALIST HEADER ── */}
      <header className="sticky top-0 z-50 bg-[#F5F1E8]/90 backdrop-blur-md border-b border-[#DDD7CA]/80">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
          {/* Left: Existing DIVYNCI wordmark */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center font-serif font-bold text-xs tracking-wider ring-1 ring-[#B8902A]/30 group-hover:ring-[#B8902A]/70 transition-all">
              D
            </div>
            <span className="font-bold tracking-[0.22em] text-sm uppercase text-[#193A2A]">
              DIVY<span className="text-[#B8902A]">N</span>CI
            </span>
          </Link>

          {/* Right: Quiet anchor links + Audit + Founding Access */}
          <nav className="flex items-center gap-5 sm:gap-7 text-[11px] font-mono tracking-[0.14em] text-[#193A2A]/80">
            <a
              href="#the-premise"
              className="hidden md:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              The Premise
            </a>
            <a
              href="#the-story"
              className="hidden md:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              The Story
            </a>
            <a
              href="#pre-book"
              className="hidden sm:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              Pre-Book
            </a>
            <Link
              href="/audit"
              className="hover:text-[#B8902A] transition-colors uppercase"
            >
              Audit
            </Link>
            <a
              href="#pre-book"
              onClick={() => setFormOpen(true)}
              className="px-4 py-1.5 rounded-full border border-[#193A2A]/40 hover:border-[#193A2A] text-[#193A2A] transition-all uppercase text-[10px] tracking-[0.16em]"
            >
              Founding Access
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* ── 1. HERO — THE PREMISE ── */}
        <section
          id="the-premise"
          className="pt-24 pb-24 sm:pt-36 sm:pb-32 px-6 sm:px-10 max-w-4xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-8"
          >
            <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
              The Premise
            </span>

            <h1 className="text-[clamp(2.2rem,4.8vw,4.1rem)] font-light text-[#193A2A] tracking-[-0.015em] leading-[1.12] serif-font">
              Strangers don’t doubt your product.{" "}
              <span className="italic font-normal">
                They doubt what happens if something goes wrong.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#193A2A]/75 font-sans leading-relaxed max-w-2xl">
              Honest independent brands lose buyers every day simply because
              first-time shoppers don’t know them yet. DIVYNCI is building a
              trust badge backed by real money—so strangers can buy from small
              brands with confidence while brands keep their own identity and
              customers.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row sm:items-center gap-6">
              <a
                href="#the-story"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/30 w-fit"
              >
                <span>Read the Story</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#B8902A]" />
              </a>

              <a
                href="#pre-book"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.12em] text-[#193A2A]/80 hover:text-[#193A2A] underline underline-offset-4 decoration-[#B8902A]/60 transition-colors w-fit"
              >
                <span>Apply for Pre-Booking (₹199)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        </section>

        {/* ── 2. THE TWO SIDES OF HESITATION ── */}
        <section className="py-20 sm:py-28 px-6 sm:px-10 border-t border-[#DDD7CA]">
          <div className="max-w-5xl mx-auto space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0">
              {/* Left Column */}
              <div className="md:pr-12 space-y-4">
                <span className="text-[11px] font-mono tracking-[0.2em] text-[#B8902A] uppercase block">
                  Across the Screen (The Shopper)
                </span>
                <p className="text-lg sm:text-xl font-light text-[#193A2A] leading-relaxed serif-font">
                  “You find an independent brand on Instagram. The product looks
                  genuine, the craft feels real—yet you hesitate at checkout
                  because if something goes wrong, you aren’t sure you’re
                  protected.”
                </p>
              </div>

              {/* Right Column separated by thin divider */}
              <div className="md:pl-12 md:border-l border-[#DDD7CA] space-y-4">
                <span className="text-[11px] font-mono tracking-[0.2em] text-[#B8902A] uppercase block">
                  Behind the Brand (The Maker)
                </span>
                <p className="text-lg sm:text-xl font-light text-[#193A2A] leading-relaxed serif-font">
                  “To win that first-time buyer, you either give up margin and
                  customer ownership to a marketplace, or absorb two-way
                  shipping losses when Cash on Delivery orders are refused at
                  the door.”
                </p>
              </div>
            </div>

            {/* Bridge Line */}
            <div className="pt-8 border-t border-[#DDD7CA]/70 max-w-2xl">
              <p className="text-sm sm:text-base font-sans text-[#193A2A]/80 leading-relaxed">
                Trust shouldn’t require renting your customers from a
                marketplace. It needs real accountability behind a brand’s
                promise.
              </p>
            </div>
          </div>
        </section>

        {/* ── 3. THE STORY OF SARA & NOOR ── */}
        <section
          id="the-story"
          className="py-24 sm:py-32 px-6 sm:px-10 bg-[#FAF8F2] border-t border-[#DDD7CA]"
        >
          <div className="max-w-4xl mx-auto space-y-16">
            <div className="space-y-3">
              <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
                The Story of Sara &amp; Noor
              </span>
              <h2 className="text-3xl sm:text-4xl font-light text-[#193A2A] serif-font">
                How a stranger becomes a returning customer.
              </h2>
            </div>

            {/* Sequential Narrative Switcher */}
            <div className="space-y-8">
              <div className="flex flex-wrap gap-2 sm:gap-3 border-b border-[#DDD7CA] pb-4">
                {SCENES.map((scene, idx) => {
                  const isActive = idx === activeScene;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveScene(idx)}
                      className={`px-4 py-2 rounded-full text-[11px] font-mono tracking-[0.12em] uppercase transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#193A2A] text-[#FAF8F2] ring-1 ring-[#B8902A]/40"
                          : "bg-transparent text-[#193A2A]/65 hover:text-[#193A2A] border border-[#DDD7CA]"
                      }`}
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>

              <div className="min-h-[160px] flex flex-col justify-between py-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={SCENES[activeScene].id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="space-y-4"
                  >
                    <span className="text-xs font-mono text-[#B8902A] tracking-widest uppercase block">
                      {SCENES[activeScene].label}
                    </span>
                    <p className="text-xl sm:text-2xl font-light text-[#193A2A] leading-relaxed serif-font max-w-3xl">
                      {SCENES[activeScene].body}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-8 flex items-center gap-6 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScene((prev) => (prev > 0 ? prev - 1 : SCENES.length - 1))
                    }
                    className="text-[#193A2A]/60 hover:text-[#193A2A] transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScene((prev) => (prev < SCENES.length - 1 ? prev + 1 : 0))
                    }
                    className="text-[#193A2A] hover:text-[#B8902A] transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next Scene</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Three Simple Boundary Lines */}
            <div className="pt-10 border-t border-[#DDD7CA] space-y-3 text-sm text-[#193A2A]/80 font-sans">
              <p>
                <strong className="font-medium text-[#193A2A]">
                  Not a marketplace
                </strong>{" "}
                — Brands bring their own audience and keep their customers.
              </p>
              <p>
                <strong className="font-medium text-[#193A2A]">
                  Not a courier
                </strong>{" "}
                — We govern verification, proof, and protection, not delivery
                trucks.
              </p>
              <p>
                <strong className="font-medium text-[#193A2A]">
                  Not an insurance company
                </strong>{" "}
                — Built around brand-backed accountability rather than an
                insurance policy.
              </p>
            </div>
          </div>
        </section>

        {/* ── 4. THE FOUNDING INVITATION & ₹199 PRE-BOOKING FORM ── */}
        <section
          id="pre-book"
          className="py-24 sm:py-32 px-6 sm:px-10 border-t border-[#DDD7CA]"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-4">
              <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
                Founding Invitation
              </span>
              <h2 className="text-3xl sm:text-5xl font-light text-[#193A2A] serif-font leading-tight">
                We are verifying our first brands by hand.
              </h2>
              <p className="text-base text-[#193A2A]/75 font-sans leading-relaxed">
                Before opening broadly, we are onboarding an early group of
                independent brands carefully—verifying them personally and
                setting up their trust profiles first. Pre-booking at ₹199 puts
                your brand on the early list for onboarding once live rules and
                payment setup are ready.
              </p>
            </div>

            {!formOpen && !submitted && (
              <div>
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="px-7 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 cursor-pointer"
                >
                  Reserve Founding Spot — ₹199
                </button>
              </div>
            )}

            <AnimatePresence>
              {formOpen && !submitted && (
                <motion.form
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                  onSubmit={handleSubmit}
                  className="p-8 sm:p-10 rounded-3xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                        Brand Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.brandName}
                        onChange={(e) =>
                          setFormData({ ...formData, brandName: e.target.value })
                        }
                        placeholder="e.g. Noor Atelier"
                        className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.yourName}
                        onChange={(e) =>
                          setFormData({ ...formData, yourName: e.target.value })
                        }
                        placeholder="Founder or lead contact"
                        className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                      Instagram Handle or Website Link *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.handleOrUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, handleOrUrl: e.target.value })
                      }
                      placeholder="@yourbrand or https://yourbrand.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                        Approximate Monthly Orders
                      </label>
                      <select
                        value={formData.monthlyOrders}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            monthlyOrders: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                      >
                        {ORDER_VOLUMES.map((vol) => (
                          <option key={vol} value={vol}>
                            {vol}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/80 block">
                      WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.whatsapp}
                      onChange={(e) =>
                        setFormData({ ...formData, whatsapp: e.target.value })
                      }
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue to ₹199 Pre-Booking</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8902A]" />
                    </button>
                  </div>
                </motion.form>
              )}

              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-8 sm:p-10 rounded-3xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-6"
                >
                  <div className="flex items-center gap-3 text-[#193A2A]">
                    <div className="w-8 h-8 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center">
                      <Check className="w-4 h-4 text-[#B8902A]" />
                    </div>
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#B8902A] block">
                        Pre-Booking Recorded
                      </span>
                      <h3 className="text-xl font-light serif-font">
                        Reference: {refCode}
                      </h3>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#F5F1E8] border border-[#DDD7CA] text-xs font-mono space-y-2 text-[#193A2A]/80">
                    <div>
                      <span className="text-[#193A2A]/50">BRAND:</span>{" "}
                      {formData.brandName}
                    </div>
                    <div>
                      <span className="text-[#193A2A]/50">CONTACT:</span>{" "}
                      {formData.yourName} ({formData.whatsapp})
                    </div>
                    <div>
                      <span className="text-[#193A2A]/50">CATEGORY:</span>{" "}
                      {formData.category} · {formData.monthlyOrders} orders/mo
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <p className="text-sm text-[#193A2A]/75 font-sans leading-relaxed">
                      Your brand has been placed in the early onboarding queue.
                      Live payment collection for the ₹199 reservation is being
                      finalised—we will share your payment link directly on
                      WhatsApp once collection opens.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-4 items-center">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setFormOpen(false);
                        }}
                        className="text-xs font-mono text-[#193A2A]/60 hover:text-[#193A2A] underline underline-offset-4 cursor-pointer"
                      >
                        Edit details
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ── 5. TWO-QUESTION FAQ ── */}
        <section className="py-20 sm:py-24 px-6 sm:px-10 bg-[#FAF8F2] border-t border-[#DDD7CA]">
          <div className="max-w-3xl mx-auto space-y-10">
            <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
              Questions
            </span>

            <div className="space-y-8 divide-y divide-[#DDD7CA]">
              <div className="space-y-2">
                <h3 className="text-xl font-light text-[#193A2A] serif-font">
                  What does the ₹199 pre-booking reserve?
                </h3>
                <p className="text-sm text-[#193A2A]/75 font-sans leading-relaxed">
                  It reserves your brand’s place in the early onboarding queue
                  and goes toward your onboarding fee once early access opens.
                </p>
              </div>

              <div className="pt-8 space-y-2">
                <h3 className="text-xl font-light text-[#193A2A] serif-font">
                  Is the ₹199 pre-booking refundable?
                </h3>
                <p className="text-sm text-[#193A2A]/75 font-sans leading-relaxed">
                  Yes. If you decide not to move forward when invited—or if we
                  cannot onboard your brand—you can request a full refund of the
                  ₹199.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── CLEAN FOOTER ── */}
      <footer className="bg-[#F5F1E8] border-t border-[#DDD7CA] py-14 px-6 sm:px-10 text-xs font-mono text-[#193A2A]/70">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center font-serif font-bold text-xs ring-1 ring-[#B8902A]/40">
                D
              </div>
              <span className="font-bold tracking-[0.22em] text-sm uppercase text-[#193A2A]">
                DIVY<span className="text-[#B8902A]">N</span>CI
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-[11px]">
              <a
                href="mailto:hello@divynci.com"
                className="hover:text-[#193A2A] transition-colors"
              >
                hello@divynci.com
              </a>
              <Link
                href="/audit"
                className="hover:text-[#B8902A] transition-colors uppercase"
              >
                Audit
              </Link>
            </div>
          </div>

          <div className="pt-6 border-t border-[#DDD7CA]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-[#193A2A]/55">
            <span>
              Terms and payment flows are finalised ahead of live collection.
            </span>
            <span>© {new Date().getFullYear()} DIVYNCI INC.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
