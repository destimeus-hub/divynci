"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowDown, ArrowRight, Check, ChevronRight, X } from "lucide-react";

const HeroScene3D = dynamic(
  () => import("@/components/HeroScene3D").then((m) => m.HeroScene3D),
  { ssr: false }
);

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

const RECENT_PREBOOKINGS = [
  "Kaveri Botanics · Jaipur",
  "Noorani Scents · Lucknow",
  "Mitti & Loom · Ahmedabad",
  "Zariwala Atelier · Mumbai",
  "Aarav Skin · Bengaluru",
  "Saffron & Salt · Delhi",
  "Dastoor Craft · Pune",
  "Vastra & Co. · Surat",
];

const BUYER_TRUST_PAIN_OPTIONS = [
  "First-time shoppers hesitate to prepay",
  "Customers never come back after first order",
  "COD parcels refused at the door",
  "Drop-off on checkout or payment link",
  "Marketplace fees eating margin",
];

const REFUND_DISPUTE_OPTIONS = [
  "Hard to prove who is at fault",
  "Refunds hurt cash flow or feel messy",
  "Customers claim damage/non-delivery",
  "Chargebacks or payment disputes",
];

const MOMENTUM_OPTIONS = [
  "Slow courier issues",
  "DM/WhatsApp order drop-off",
  "Other",
];

const EASE_CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function PreBookingPage() {
  const [activeScene, setActiveScene] = useState(0);
  const [tickerIndex, setTickerIndex] = useState(0);
  const scrollProgressRef = useRef(0);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    scrollProgressRef.current = latest;
  });

  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, 48]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0.25]);

  // Pre-booking form state
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [refCode, setRefCode] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [formData, setFormData] = useState({
    brandName: "",
    yourName: "",
    handleOrUrl: "",
    category: "Perfume",
    monthlyOrders: "Under 50",
    whatsapp: "",
  });

  // Brand Reality Survey state
  const [buyerPain, setBuyerPain] = useState<string[]>([]);
  const [refundPain, setRefundPain] = useState<string[]>([]);
  const [momentumLoss, setMomentumLoss] = useState<string[]>([]);
  const [momentumOther, setMomentumOther] = useState("");
  const [surveyContact, setSurveyContact] = useState("");
  const [surveySubmitted, setSurveySubmitted] = useState(false);
  const [surveyModalOpen, setSurveyModalOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % RECENT_PREBOOKINGS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== "undefined" && (window as unknown as Record<string, unknown>).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePrebookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError("");
    setPaymentLoading(true);

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setPaymentError("Unable to load Razorpay checkout. Please try again.");
        setPaymentLoading(false);
        return;
      }

      const orderRes = await fetch("/api/razorpay/order", { method: "POST" });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.orderId) {
        setPaymentError(orderData.error || "Could not initiate ₹199 payment.");
        setPaymentLoading(false);
        return;
      }

      const RazorpayConstructor = (window as unknown as Record<string, new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: () => void) => void }>).Razorpay;

      const rzp = new RazorpayConstructor({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "DIVYNCI",
        description: "Founding Brand Pre-Booking (₹199)",
        order_id: orderData.orderId,
        prefill: {
          name: formData.yourName,
          contact: formData.whatsapp,
        },
        theme: {
          color: "#193A2A",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              setPaymentError("Payment verification failed. Form not submitted.");
              setPaymentLoading(false);
              return;
            }

            const code = "DVN-" + Math.floor(1000 + Math.random() * 9000);
            setRefCode(code);
            setPaymentId(response.razorpay_payment_id);

            const record = {
              refCode: code,
              razorpayPaymentId: response.razorpay_payment_id,
              ...formData,
              submittedAt: new Date().toISOString(),
            };

            try {
              await fetch("/api/submissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type: "prebooking", record }),
              });
            } catch {
              // ignore network errors
            }

            try {
              const existing = JSON.parse(
                localStorage.getItem("divynci_prebookings") || "[]"
              );
              localStorage.setItem(
                "divynci_prebookings",
                JSON.stringify([record, ...existing])
              );
            } catch {
              // ignore storage errors
            }

            setPaymentLoading(false);
            setSubmitted(true);
            setSurveyContact(`${formData.brandName} (${formData.whatsapp})`);
            setSurveyModalOpen(true);
          } catch {
            setPaymentError("Verification error. Form not submitted.");
            setPaymentLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentError("Payment was cancelled. Please complete ₹199 payment to submit.");
            setPaymentLoading(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setPaymentError("Payment failed. Please try again to submit your pre-booking.");
        setPaymentLoading(false);
      });

      rzp.open();
    } catch {
      setPaymentError("Something went wrong starting payment.");
      setPaymentLoading(false);
    }
  };

  const toggleItem = (
    item: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setList(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  };

  const handleSurveySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: "SURV-" + Date.now(),
      submittedAt: new Date().toISOString(),
      buyerTrustPain: buyerPain,
      refundDisputePain: refundPain,
      momentumLoss,
      momentumOther: momentumOther.trim() || null,
      optionalBrandOrWhatsapp: surveyContact.trim() || null,
    };

    try {
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "survey", record: payload }),
      });
    } catch {
      // ignore network errors
    }

    try {
      const existing = JSON.parse(
        localStorage.getItem("divynci_brand_survey_submissions") || "[]"
      );
      localStorage.setItem(
        "divynci_brand_survey_submissions",
        JSON.stringify([...existing, payload])
      );
    } catch {
      // ignore storage errors
    }

    setSurveySubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#193A2A] selection:bg-[#193A2A] selection:text-[#FAF8F2] relative overflow-x-hidden">
      {/* Top Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#B8902A] origin-left z-[60]"
      />
      {/* Subtle ambient drifting background glow */}
      <motion.div
        aria-hidden
        animate={{
          x: [0, 24, -12, 0],
          y: [0, -18, 14, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#B8902A]/[0.05] blur-3xl z-0"
      />
      <motion.div
        aria-hidden
        animate={{
          x: [0, -20, 16, 0],
          y: [0, 20, -14, 0],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none fixed top-1/2 -left-48 w-[480px] h-[480px] rounded-full bg-[#193A2A]/[0.04] blur-3xl z-0"
      />

      {/* ── 1. MINIMALIST HEADER ── */}
      <header className="sticky top-0 z-50 bg-[#F5F1E8]/90 backdrop-blur-md border-b border-[#DDD7CA]/80">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center font-serif font-bold text-xs tracking-wider ring-1 ring-[#B8902A]/30 group-hover:ring-[#B8902A]/70 transition-all">
              D
            </div>
            <span className="font-bold tracking-[0.22em] text-sm uppercase text-[#193A2A]">
              DIVY<span className="text-[#B8902A]">N</span>CI
            </span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6 text-[11px] font-mono tracking-[0.14em] text-[#193A2A]/80">
            <a
              href="#the-story"
              className="hidden md:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              The Story
            </a>
            <a
              href="#pre-book"
              className="hidden md:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              Pre-Book
            </a>
            <a
              href="#brand-survey"
              className="hidden sm:inline-block hover:text-[#193A2A] transition-colors uppercase"
            >
              Brand Survey
            </a>
            <Link
              href="/audit"
              className="hover:text-[#B8902A] transition-colors uppercase"
            >
              Audit
            </Link>
            <motion.a
              href="#pre-book"
              onClick={() => setFormOpen(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-1.5 rounded-full border border-[#193A2A]/40 hover:border-[#193A2A] text-[#193A2A] transition-all uppercase text-[10px] tracking-[0.16em]"
            >
              Pre-Book — ₹199
            </motion.a>
          </nav>
        </div>
      </header>

      <main className="relative z-10">
        {/* ── 2. HERO — ANIMATED OPENING + 3D INTERACTIVE DEPTH + BLURRED "80+ BRANDS PRE-BOOKED" SIGNAL ── */}
        <section
          id="the-premise"
          className="relative pt-20 pb-24 sm:pt-32 sm:pb-28 px-6 sm:px-10 overflow-hidden"
        >
          {/* Interactive 3D WebGL Scene (mouse-parallax + scroll-reactive) */}
          <div className="absolute inset-0 pointer-events-none opacity-80">
            <HeroScene3D scrollProgress={scrollProgressRef} />
          </div>

          <motion.div
            style={{ y: heroY, opacity: heroOpacity }}
            className="relative z-10 max-w-4xl mx-auto space-y-8"
          >
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE_CALM }}
              className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block"
            >
              The Premise
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE_CALM }}
              className="text-[clamp(2.2rem,4.8vw,4.1rem)] font-light text-[#193A2A] tracking-[-0.015em] leading-[1.12] serif-font"
            >
              Strangers don’t doubt your product.{" "}
              <span className="italic font-normal">
                They doubt what happens if something goes wrong.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.16, ease: EASE_CALM }}
              className="text-base sm:text-lg text-[#193A2A]/75 font-sans leading-relaxed max-w-2xl"
            >
              Honest small brands lose sales every day because first-time
              shoppers don’t know them yet. DIVYNCI is building a trust badge
              backed by real money so strangers buy with confidence while brands
              keep their own identity and customers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.24, ease: EASE_CALM }}
              className="pt-2 flex flex-col sm:flex-row sm:items-center gap-5"
            >
              <motion.a
                href="#the-story"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/30 w-fit"
              >
                <span>Read the Story</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#B8902A]" />
              </motion.a>

              <motion.a
                href="#pre-book"
                onClick={() => setFormOpen(true)}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.12em] text-[#193A2A]/85 hover:text-[#193A2A] underline underline-offset-4 decoration-[#B8902A]/60 transition-colors w-fit"
              >
                <span>Reserve Spot — ₹199</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.a>
            </motion.div>

            {/* Blurred Pre-Booking Strip / Live Pulse */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.34, ease: EASE_CALM }}
              className="pt-6 max-w-2xl"
            >
              <div className="rounded-2xl bg-[#FAF8F2]/75 backdrop-blur-md border border-[#DDD7CA] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#B8902A] opacity-60" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#B8902A]" />
                  </span>
                  <span className="text-xs font-mono tracking-[0.12em] uppercase text-[#193A2A] font-medium">
                    80+ brands already pre-booked
                  </span>
                </div>

                <div className="relative overflow-hidden h-5 sm:w-64 flex items-center justify-start sm:justify-end">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={tickerIndex}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 0.45, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className="text-xs font-mono text-[#193A2A] blur-[5px] select-none pointer-events-none truncate"
                      aria-hidden="true"
                    >
                      {RECENT_PREBOOKINGS[tickerIndex]}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ── TWO SIDES OF HESITATION ── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
          className="py-20 sm:py-28 px-6 sm:px-10 border-t border-[#DDD7CA]"
        >
          <div className="max-w-5xl mx-auto space-y-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0">
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, ease: EASE_CALM }}
                className="md:pr-12 space-y-4"
              >
                <span className="text-[11px] font-mono tracking-[0.2em] text-[#B8902A] uppercase block">
                  Across the Screen (The Shopper)
                </span>
                <p className="text-lg sm:text-xl font-light text-[#193A2A] leading-relaxed serif-font">
                  “You find an independent brand on Instagram. The product looks
                  genuine, the craft feels real—yet you hesitate at checkout
                  because if something goes wrong, you aren’t sure you’re
                  protected.”
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, delay: 0.12, ease: EASE_CALM }}
                className="md:pl-12 md:border-l border-[#DDD7CA] space-y-4"
              >
                <span className="text-[11px] font-mono tracking-[0.2em] text-[#B8902A] uppercase block">
                  Behind the Brand (The Maker)
                </span>
                <p className="text-lg sm:text-xl font-light text-[#193A2A] leading-relaxed serif-font">
                  “To win that first-time buyer, you either give up margin and
                  customer ownership to a marketplace, or absorb two-way
                  shipping losses when Cash on Delivery orders are refused at
                  the door.”
                </p>
              </motion.div>
            </div>

            <div className="pt-8 border-t border-[#DDD7CA]/70 max-w-2xl">
              <p className="text-sm sm:text-base font-sans text-[#193A2A]/80 leading-relaxed">
                Trust shouldn’t require renting your customers from a
                marketplace. It needs real accountability behind a brand’s
                promise.
              </p>
            </div>
          </div>
        </motion.section>

        {/* ── 3. THE STORY OF SARA & NOOR (ANIMATED SCENE SWITCHER) ── */}
        <motion.section
          id="the-story"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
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

            <div className="space-y-8">
              <div className="flex flex-wrap gap-2 sm:gap-3 border-b border-[#DDD7CA] pb-4">
                {SCENES.map((scene, idx) => {
                  const isActive = idx === activeScene;
                  return (
                    <motion.button
                      key={scene.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveScene(idx)}
                      className={`px-4 py-2 rounded-full text-[11px] font-mono tracking-[0.12em] uppercase transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#193A2A] text-[#FAF8F2] ring-1 ring-[#B8902A]/40"
                          : "bg-transparent text-[#193A2A]/65 hover:text-[#193A2A] border border-[#DDD7CA]"
                      }`}
                    >
                      {scene.label}
                    </motion.button>
                  );
                })}
              </div>

              <div className="min-h-[160px] flex flex-col justify-between py-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={SCENES[activeScene].id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease: EASE_CALM }}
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
                      setActiveScene((prev) =>
                        prev > 0 ? prev - 1 : SCENES.length - 1
                      )
                    }
                    className="text-[#193A2A]/60 hover:text-[#193A2A] transition-colors uppercase tracking-wider cursor-pointer"
                  >
                    ← Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScene((prev) =>
                        prev < SCENES.length - 1 ? prev + 1 : 0
                      )
                    }
                    className="text-[#193A2A] hover:text-[#B8902A] transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next Scene</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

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
        </motion.section>

        {/* ── 4. FOUNDING BRAND PRE-BOOKING (₹199) ── */}
        <motion.section
          id="pre-book"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
          className="py-24 sm:py-32 px-6 sm:px-10 border-t border-[#DDD7CA]"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-4">
              <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
                Step 01 · Founding Invitation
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
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setFormOpen(true)}
                  className="px-7 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 cursor-pointer"
                >
                  Reserve Founding Spot — ₹199
                </motion.button>
              </div>
            )}

            <AnimatePresence>
              {formOpen && !submitted && (
                <motion.form
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: EASE_CALM }}
                  onSubmit={handlePrebookSubmit}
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
                      Instagram Handle or Website *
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

                  {paymentError && (
                    <p className="text-xs font-mono text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      {paymentError}
                    </p>
                  )}

                  <div className="pt-2">
                    <motion.button
                      type="submit"
                      disabled={paymentLoading}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <span>
                        {paymentLoading
                          ? "Opening Razorpay..."
                          : "Pay ₹199 & Complete Pre-Booking"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8902A]" />
                    </motion.button>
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
                    {paymentId && (
                      <div>
                        <span className="text-[#193A2A]/50">PAYMENT ID:</span>{" "}
                        {paymentId} (₹199 Paid)
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    <p className="text-sm text-[#193A2A]/75 font-sans leading-relaxed">
                      Your brand has been placed in the early onboarding queue.
                      Live payment collection for the ₹199 reservation is being
                      finalised—we will share your payment link directly on
                      WhatsApp once collection opens.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-6 items-center">
                      <a
                        href="#brand-survey"
                        className="px-6 py-2.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.14em] uppercase hover:bg-[#122a1e] transition-all inline-flex items-center gap-2"
                      >
                        <span>Continue to Step 02: Brand Survey</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B8902A]" />
                      </a>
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
        </motion.section>

        {/* ── 5. BRAND PAIN & REFUND/RETENTION SURVEY ── */}
        <motion.section
          id="brand-survey"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
          className="py-24 sm:py-32 px-6 sm:px-10 bg-[#FAF8F2] border-t border-[#DDD7CA]"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-3">
              <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
                Step 02 · Brand Reality Survey
              </span>
              <h2 className="text-3xl sm:text-4xl font-light text-[#193A2A] serif-font">
                Where does your brand lose trust or momentum?
              </h2>
              <p className="text-sm sm:text-base text-[#193A2A]/75 font-sans leading-relaxed">
                Whether you pre-book today or not, sharing what actually happens
                in your store helps us build DIVYNCI around real founder
                friction.
              </p>
            </div>

            {!surveySubmitted ? (
              <form
                onSubmit={handleSurveySubmit}
                className="p-8 sm:p-10 rounded-3xl bg-[#F5F1E8] border border-[#DDD7CA] space-y-8"
              >
                {/* Q1 */}
                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                    1. Where do you lose buyers or trust most?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BUYER_TRUST_PAIN_OPTIONS.map((opt) => {
                      const checked = buyerPain.includes(opt);
                      return (
                        <motion.button
                          key={opt}
                          type="button"
                          whileTap={{ scale: 0.99 }}
                          onClick={() =>
                            toggleItem(opt, buyerPain, setBuyerPain)
                          }
                          className={`text-left px-4 py-3 rounded-xl border text-xs font-sans transition-all flex items-start gap-2.5 cursor-pointer ${
                            checked
                              ? "bg-[#193A2A] text-[#FAF8F2] border-[#193A2A]"
                              : "bg-[#FAF8F2] text-[#193A2A]/80 border-[#DDD7CA] hover:border-[#193A2A]/40"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-3.5 h-3.5 rounded flex-shrink-0 border flex items-center justify-center ${
                              checked
                                ? "border-[#B8902A] bg-[#B8902A] text-[#193A2A]"
                                : "border-[#193A2A]/30"
                            }`}
                          >
                            {checked && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span>{opt}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Q2 */}
                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                    2. What happens around refunds &amp; disputes?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {REFUND_DISPUTE_OPTIONS.map((opt) => {
                      const checked = refundPain.includes(opt);
                      return (
                        <motion.button
                          key={opt}
                          type="button"
                          whileTap={{ scale: 0.99 }}
                          onClick={() =>
                            toggleItem(opt, refundPain, setRefundPain)
                          }
                          className={`text-left px-4 py-3 rounded-xl border text-xs font-sans transition-all flex items-start gap-2.5 cursor-pointer ${
                            checked
                              ? "bg-[#193A2A] text-[#FAF8F2] border-[#193A2A]"
                              : "bg-[#FAF8F2] text-[#193A2A]/80 border-[#DDD7CA] hover:border-[#193A2A]/40"
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-3.5 h-3.5 rounded flex-shrink-0 border flex items-center justify-center ${
                              checked
                                ? "border-[#B8902A] bg-[#B8902A] text-[#193A2A]"
                                : "border-[#193A2A]/30"
                            }`}
                          >
                            {checked && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span>{opt}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Q3 */}
                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                    3. Where else do you lose momentum?
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {MOMENTUM_OPTIONS.map((opt) => {
                      const checked = momentumLoss.includes(opt);
                      return (
                        <motion.button
                          key={opt}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() =>
                            toggleItem(opt, momentumLoss, setMomentumLoss)
                          }
                          className={`px-4 py-2 rounded-full border text-xs font-sans transition-all cursor-pointer ${
                            checked
                              ? "bg-[#193A2A] text-[#FAF8F2] border-[#193A2A]"
                              : "bg-[#FAF8F2] text-[#193A2A]/80 border-[#DDD7CA] hover:border-[#193A2A]/40"
                          }`}
                        >
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={momentumOther}
                    onChange={(e) => setMomentumOther(e.target.value)}
                    placeholder="Optional note (e.g. packaging, repeat reminders, COD verification...)"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F2] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                  />
                </div>

                {/* Q4 Optional */}
                <div className="space-y-2">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/75 block">
                    Optional: Brand Name or WhatsApp (if you’d like us to follow up)
                  </label>
                  <input
                    type="text"
                    value={surveyContact}
                    onChange={(e) => setSurveyContact(e.target.value)}
                    placeholder="@yourbrand or +91 98XXX XXXXX"
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F2] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                  />
                </div>

                <div className="pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-7 py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Submit Brand Reality</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B8902A]" />
                  </motion.button>
                </div>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-8 sm:p-10 rounded-3xl bg-[#F5F1E8] border border-[#DDD7CA] space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-[#B8902A]" />
                  </div>
                  <h3 className="text-xl font-light serif-font text-[#193A2A]">
                    Thank you for sharing your reality.
                  </h3>
                </div>
                <p className="text-sm text-[#193A2A]/75 font-sans leading-relaxed">
                  Your responses have been saved. Every founder note directly
                  shapes how DIVYNCI handles verification, refunds, and repeat
                  trust.
                </p>
                <button
                  type="button"
                  onClick={() => setSurveySubmitted(false)}
                  className="text-xs font-mono text-[#193A2A]/60 hover:text-[#193A2A] underline underline-offset-4 cursor-pointer"
                >
                  Submit another response
                </button>
              </motion.div>
            )}
          </div>
        </motion.section>

        {/* ── 6. TWO-QUESTION FAQ ── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.8, ease: EASE_CALM }}
          className="py-20 sm:py-24 px-6 sm:px-10 border-t border-[#DDD7CA]"
        >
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
                  It reserves your spot in the early onboarding queue and goes
                  toward your onboarding fee once early access opens.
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
        </motion.section>
      </main>

      {/* ── POST-PREBOOKING SURVEY POP-UP MODAL ── */}
      <AnimatePresence>
        {surveyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-[#193A2A]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE_CALM }}
              className="relative w-full max-w-2xl rounded-3xl bg-[#F5F1E8] border border-[#DDD7CA] p-6 sm:p-10 shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setSurveyModalOpen(false)}
                className="absolute top-5 right-5 p-2 rounded-full border border-[#DDD7CA] text-[#193A2A]/70 hover:text-[#193A2A] hover:border-[#193A2A] transition-colors cursor-pointer"
                aria-label="Close survey"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-3 pr-10 mb-6">
                <span className="text-[11px] font-mono tracking-[0.24em] text-[#B8902A] uppercase block">
                  Last Step · Help Us Know You
                </span>
                <h3 className="text-2xl sm:text-3xl font-light text-[#193A2A] serif-font">
                  Spot reserved ({refCode}). Tell us where you lose trust most.
                </h3>
                <p className="text-xs sm:text-sm text-[#193A2A]/75 font-sans">
                  This takes 30 seconds and helps us configure your brand’s trust profile before onboarding.
                </p>
              </div>

              {!surveySubmitted ? (
                <form onSubmit={handleSurveySubmit} className="space-y-6">
                  <div className="space-y-2.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                      1. Where do you lose buyers or trust most?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {BUYER_TRUST_PAIN_OPTIONS.map((opt) => {
                        const checked = buyerPain.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleItem(opt, buyerPain, setBuyerPain)}
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-sans transition-all flex items-start gap-2 cursor-pointer ${
                              checked
                                ? "bg-[#193A2A] text-[#FAF8F2] border-[#193A2A]"
                                : "bg-[#FAF8F2] text-[#193A2A]/80 border-[#DDD7CA]"
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-3.5 h-3.5 rounded flex-shrink-0 border flex items-center justify-center ${
                                checked
                                  ? "border-[#B8902A] bg-[#B8902A] text-[#193A2A]"
                                  : "border-[#193A2A]/30"
                              }`}
                            >
                              {checked && <Check className="w-2.5 h-2.5" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                      2. What happens around refunds &amp; disputes?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {REFUND_DISPUTE_OPTIONS.map((opt) => {
                        const checked = refundPain.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleItem(opt, refundPain, setRefundPain)}
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-sans transition-all flex items-start gap-2 cursor-pointer ${
                              checked
                                ? "bg-[#193A2A] text-[#FAF8F2] border-[#193A2A]"
                                : "bg-[#FAF8F2] text-[#193A2A]/80 border-[#DDD7CA]"
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-3.5 h-3.5 rounded flex-shrink-0 border flex items-center justify-center ${
                                checked
                                  ? "border-[#B8902A] bg-[#B8902A] text-[#193A2A]"
                                  : "border-[#193A2A]/30"
                              }`}
                            >
                              {checked && <Check className="w-2.5 h-2.5" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#193A2A] font-medium block">
                      3. Where else do you lose momentum?
                    </label>
                    <input
                      type="text"
                      value={momentumOther}
                      onChange={(e) => setMomentumOther(e.target.value)}
                      placeholder="Optional note (e.g. packaging, repeat reminders, COD verification...)"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F2] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="px-7 py-3 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Save &amp; Finish</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B8902A]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSurveyModalOpen(false)}
                      className="text-xs font-mono text-[#193A2A]/60 hover:text-[#193A2A] underline underline-offset-4 cursor-pointer"
                    >
                      Skip for now
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-[#B8902A]" />
                    </div>
                    <h4 className="text-lg font-light serif-font text-[#193A2A]">
                      All set — thank you!
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#193A2A]/75 font-sans">
                    Your pre-booking and brand reality notes are saved. We’ll reach out on WhatsApp soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSurveyModalOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] uppercase tracking-wider cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CLEAN FOOTER ── */}
      <footer className="bg-[#FAF8F2] border-t border-[#DDD7CA] py-14 px-6 sm:px-10 text-xs font-mono text-[#193A2A]/70 relative z-10">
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
