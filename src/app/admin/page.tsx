"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Download,
  Lock,
  LogOut,
  Search,
  RefreshCw,
  MessageSquare,
  Users,
  ClipboardList,
  Trash2,
} from "lucide-react";

interface PrebookingRecord {
  refCode: string;
  brandName: string;
  yourName: string;
  handleOrUrl: string;
  category: string;
  monthlyOrders: string;
  whatsapp: string;
  submittedAt: string;
}

interface SurveyRecord {
  id: string;
  submittedAt: string;
  buyerTrustPain: string[];
  refundDisputePain: string[];
  momentumLoss: string[];
  momentumOther: string | null;
  optionalBrandOrWhatsapp: string | null;
}

const VALID_USER = "Amber1";
const VALID_PIN = "9125";

function downloadExcelCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [userId, setUserId] = useState("");
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");

  const [activePanel, setActivePanel] = useState<"prebookings" | "feedback">("prebookings");
  const [prebookings, setPrebookings] = useState<PrebookingRecord[]>([]);
  const [surveys, setSurveys] = useState<SurveyRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [auditVisible, setAuditVisible] = useState(true);

  const loadData = async () => {
    let remotePb: PrebookingRecord[] = [];
    let remoteSv: SurveyRecord[] = [];
    let remoteAudit: boolean | null = null;

    try {
      const res = await fetch("/api/submissions", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        remotePb = Array.isArray(data.prebookings) ? data.prebookings : [];
        remoteSv = Array.isArray(data.surveys) ? data.surveys : [];
        if (data.settings && typeof data.settings.auditVisible === "boolean") {
          remoteAudit = data.settings.auditVisible;
        }
      }
    } catch {
      // ignore network errors
    }

    try {
      const localPb: PrebookingRecord[] = JSON.parse(
        localStorage.getItem("divynci_prebookings") || "[]"
      );
      const localSv: SurveyRecord[] = JSON.parse(
        localStorage.getItem("divynci_brand_survey_submissions") || "[]"
      );

      // Merge remote + local (deduplicated by refCode / id)
      const pbMap = new Map<string, PrebookingRecord>();
      [...remotePb, ...(Array.isArray(localPb) ? localPb : [])].forEach((item) => {
        if (item?.refCode) pbMap.set(item.refCode, item);
      });
      setPrebookings(Array.from(pbMap.values()));

      const svMap = new Map<string, SurveyRecord>();
      [...remoteSv, ...(Array.isArray(localSv) ? localSv : [])].forEach((item) => {
        if (item?.id) svMap.set(item.id, item);
      });
      setSurveys(Array.from(svMap.values()));

      const localAudit = localStorage.getItem("divynci_audit_visible");
      if (localAudit !== null) {
        setAuditVisible(localAudit === "true");
      } else if (remoteAudit !== null) {
        setAuditVisible(remoteAudit);
      }
    } catch {
      setPrebookings(remotePb);
      setSurveys(remoteSv);
      if (remoteAudit !== null) setAuditVisible(remoteAudit);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem("divynci_admin_auth") === "true") {
      setAuthenticated(true);
      loadData();
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (userId.trim() === VALID_USER && pin.trim() === VALID_PIN) {
      sessionStorage.setItem("divynci_admin_auth", "true");
      setAuthenticated(true);
      setAuthError("");
      loadData();
    } else {
      setAuthError("Invalid User ID or PIN.");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("divynci_admin_auth");
    setAuthenticated(false);
    setUserId("");
    setPin("");
  };

  const filteredPrebookings = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return prebookings;
    return prebookings.filter(
      (p) =>
        p.brandName.toLowerCase().includes(q) ||
        p.yourName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.refCode.toLowerCase().includes(q) ||
        p.whatsapp.toLowerCase().includes(q)
    );
  }, [prebookings, searchQuery]);

  const filteredSurveys = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return surveys;
    return surveys.filter(
      (s) =>
        (s.optionalBrandOrWhatsapp || "").toLowerCase().includes(q) ||
        s.buyerTrustPain.join(" ").toLowerCase().includes(q) ||
        s.refundDisputePain.join(" ").toLowerCase().includes(q) ||
        (s.momentumOther || "").toLowerCase().includes(q)
    );
  }, [surveys, searchQuery]);

  const exportPrebookingsExcel = () => {
    const headers = [
      "Ref Code",
      "Brand Name",
      "Founder Name",
      "Instagram / Website",
      "Category",
      "Monthly Orders",
      "WhatsApp",
      "Submitted At",
    ];
    const rows = filteredPrebookings.map((p) => [
      p.refCode,
      p.brandName,
      p.yourName,
      p.handleOrUrl,
      p.category,
      p.monthlyOrders,
      p.whatsapp,
      new Date(p.submittedAt).toLocaleString(),
    ]);
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadExcelCSV(`divynci-prebookings-${dateStr}.csv`, headers, rows);
  };

  const exportFeedbackExcel = () => {
    const headers = [
      "Survey ID",
      "Buyer & Trust Pain",
      "Refund & Dispute Pain",
      "Momentum Loss",
      "Extra Note",
      "Brand / WhatsApp",
      "Submitted At",
    ];
    const rows = filteredSurveys.map((s) => [
      s.id,
      s.buyerTrustPain.join(" | "),
      s.refundDisputePain.join(" | "),
      s.momentumLoss.join(" | "),
      s.momentumOther || "",
      s.optionalBrandOrWhatsapp || "",
      new Date(s.submittedAt).toLocaleString(),
    ]);
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadExcelCSV(`divynci-feedback-${dateStr}.csv`, headers, rows);
  };

  const toggleAuditVisibility = async () => {
    const next = !auditVisible;
    setAuditVisible(next);
    try {
      localStorage.setItem("divynci_audit_visible", String(next));
      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "settings", record: { auditVisible: next } }),
      });
    } catch {
      // ignore network errors
    }
  };

  const clearAllData = () => {
    if (confirm("Clear all saved pre-bookings and feedback from this browser?")) {
      localStorage.removeItem("divynci_prebookings");
      localStorage.removeItem("divynci_brand_survey_submissions");
      loadData();
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] text-[#193A2A] flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-[#FAF8F2] border border-[#DDD7CA] shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center ring-1 ring-[#B8902A]/40">
              <Lock className="w-4 h-4 text-[#B8902A]" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#B8902A] block">
                Private Founder Desk
              </span>
              <h1 className="text-2xl font-light serif-font text-[#193A2A]">
                DIVYNCI Admin
              </h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/75 block">
                User ID
              </label>
              <input
                type="text"
                required
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter User ID"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#193A2A]/75 block">
                PIN
              </label>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                className="w-full px-4 py-3 rounded-xl bg-[#F5F1E8] border border-[#DDD7CA] text-sm text-[#193A2A] focus:outline-none focus:border-[#193A2A]"
              />
            </div>

            {authError && (
              <p className="text-xs font-mono text-red-700">{authError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#193A2A] text-[#FAF8F2] font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-[#122a1e] transition-all ring-1 ring-[#B8902A]/40 cursor-pointer"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-xs font-mono text-[#193A2A]/60 hover:text-[#193A2A] underline underline-offset-4"
            >
              ← Back to DIVYNCI
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#193A2A]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur-md border-b border-[#DDD7CA]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-[#193A2A] text-[#FAF8F2] flex items-center justify-center font-serif font-bold text-xs ring-1 ring-[#B8902A]/40">
              D
            </div>
            <span className="font-bold tracking-[0.2em] text-sm uppercase">
              DIVY<span className="text-[#B8902A]">N</span>CI · ADMIN
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <Link
              href="/"
              className="text-[#193A2A]/70 hover:text-[#193A2A] uppercase"
            >
              Live Site
            </Link>
            <button
              type="button"
              onClick={loadData}
              className="p-2 rounded-full border border-[#DDD7CA] hover:border-[#193A2A] transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DDD7CA] hover:border-[#193A2A] uppercase text-[10px] tracking-wider cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        {/* KPI Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B8902A]">
              Panel 01 · Pre-Bookings
            </span>
            <div className="text-3xl font-light serif-font">
              {prebookings.length}
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B8902A]">
              Panel 02 · Brand Feedback
            </span>
            <div className="text-3xl font-light serif-font">
              {surveys.length}
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-[#193A2A] text-[#FAF8F2] rounded-2xl space-y-2 flex flex-col justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B8902A]">
              Quick Actions
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={
                  activePanel === "prebookings"
                    ? exportPrebookingsExcel
                    : exportFeedbackExcel
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#B8902A] text-[#193A2A] font-mono text-[10px] font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Export Excel (.csv)</span>
              </button>
              <button
                type="button"
                onClick={toggleAuditVisibility}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  auditVisible
                    ? "bg-[#FAF8F2] text-[#193A2A]"
                    : "bg-red-900/60 text-red-100 border border-red-400/40"
                }`}
              >
                <span>Audit: {auditVisible ? "Open" : "Closed"}</span>
              </button>
              <button
                type="button"
                onClick={clearAllData}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#FAF8F2]/25 text-[#FAF8F2]/75 font-mono text-[10px] uppercase hover:text-white cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2-Panel Switcher + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActivePanel("prebookings")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activePanel === "prebookings"
                  ? "bg-[#193A2A] text-[#FAF8F2] ring-1 ring-[#B8902A]/40"
                  : "bg-[#FAF8F2] text-[#193A2A]/70 border border-[#DDD7CA]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>1. Pre-Bookings ({prebookings.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePanel("feedback")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                activePanel === "feedback"
                  ? "bg-[#193A2A] text-[#FAF8F2] ring-1 ring-[#B8902A]/40"
                  : "bg-[#FAF8F2] text-[#193A2A]/70 border border-[#DDD7CA]"
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>2. Brand Feedback ({surveys.length})</span>
            </button>
          </div>

          <div className="relative sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#193A2A]/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search brand, name, category..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#FAF8F2] border border-[#DDD7CA] text-xs font-mono focus:outline-none focus:border-[#193A2A]"
            />
          </div>
        </div>

        {/* PANEL 1: PRE-BOOKINGS */}
        {activePanel === "prebookings" && (
          <div className="rounded-3xl bg-[#FAF8F2] border border-[#DDD7CA] overflow-hidden">
            {filteredPrebookings.length === 0 ? (
              <div className="p-12 text-center text-sm font-mono text-[#193A2A]/60">
                No pre-bookings recorded yet. Submissions from / will appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#DDD7CA] font-mono text-[10px] uppercase tracking-wider text-[#193A2A]/60 bg-[#F5F1E8]">
                      <th className="py-3.5 px-4">Ref</th>
                      <th className="py-3.5 px-4">Brand</th>
                      <th className="py-3.5 px-4">Founder</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Orders/Mo</th>
                      <th className="py-3.5 px-4">WhatsApp</th>
                      <th className="py-3.5 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD7CA]/60">
                    {filteredPrebookings.map((item) => (
                      <tr key={item.refCode} className="hover:bg-[#F5F1E8]/60">
                        <td className="py-3.5 px-4 font-mono font-bold text-[#B8902A]">
                          {item.refCode}
                        </td>
                        <td className="py-3.5 px-4 font-medium">
                          <div>{item.brandName}</div>
                          <div className="text-[11px] text-[#193A2A]/60">
                            {item.handleOrUrl}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">{item.yourName}</td>
                        <td className="py-3.5 px-4 font-mono">{item.category}</td>
                        <td className="py-3.5 px-4 font-mono">
                          {item.monthlyOrders}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <a
                            href={`https://wa.me/${item.whatsapp.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#193A2A] hover:text-[#B8902A] underline underline-offset-2"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{item.whatsapp}</span>
                          </a>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-[#193A2A]/60">
                          {new Date(item.submittedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* PANEL 2: BRAND FEEDBACK */}
        {activePanel === "feedback" && (
          <div className="space-y-4">
            {filteredSurveys.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#FAF8F2] border border-[#DDD7CA] text-center text-sm font-mono text-[#193A2A]/60">
                No brand survey responses yet. Submissions from / will appear here.
              </div>
            ) : (
              filteredSurveys.map((s) => (
                <div
                  key={s.id}
                  className="p-6 rounded-2xl bg-[#FAF8F2] border border-[#DDD7CA] space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD7CA]/70 pb-3 text-xs font-mono">
                    <span className="font-bold text-[#B8902A]">{s.id}</span>
                    <span className="text-[#193A2A]/60">
                      {new Date(s.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#193A2A]/55 block mb-1">
                        Buyer &amp; Trust Pain
                      </span>
                      <p className="text-[#193A2A]">
                        {s.buyerTrustPain.length
                          ? s.buyerTrustPain.join(", ")
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#193A2A]/55 block mb-1">
                        Refunds &amp; Disputes
                      </span>
                      <p className="text-[#193A2A]">
                        {s.refundDisputePain.length
                          ? s.refundDisputePain.join(", ")
                          : "—"}
                      </p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#193A2A]/55 block mb-1">
                        Momentum &amp; Contact
                      </span>
                      <p className="text-[#193A2A]">
                        {s.momentumLoss.join(", ")}
                        {s.momentumOther ? ` — "${s.momentumOther}"` : ""}
                      </p>
                      {s.optionalBrandOrWhatsapp && (
                        <p className="mt-1 font-mono text-[#B8902A]">
                          Contact: {s.optionalBrandOrWhatsapp}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
