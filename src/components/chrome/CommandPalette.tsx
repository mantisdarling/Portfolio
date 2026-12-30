"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  CornerDownLeft,
  Search,
  Terminal,
  X,
} from "lucide-react";
import { TERMINAL_OUTPUTS } from "@/data/commands";
import { localizeHref } from "@/data/locales";
import { caseStudies } from "@/data/caseStudies";
import { PROFILE_CITATION, SITE, SPEAKER_BIO } from "@/data/portfolio";
import { useSound } from "@/components/chrome/SoundProvider";
import { useFocusTrap } from "@/lib/use-focus-trap";

import type { Locale } from "@/data/locales";
interface CommandPaletteProps {
  locale: Locale;
  open: boolean;
  onClose: () => void;
  onOpenContact?: () => void;
}

interface PaletteItem {
  id: string;
  group: "Case Studies" | "Navigate" | "Copy & Identity" | "Terminal";
  label: string;
  hint: string;
  keywords: string;
  action: () => void;
}

/**
 * Interactive Command Palette modal triggered by `$ npx start @mantisdarling`
 * in the footer or `Cmd+K` / `Ctrl+K` anywhere on the site.
 */
export function CommandPalette({
  locale,
  open,
  onClose,
  onOpenContact,
}: CommandPaletteProps) {
  const router = useRouter();
  const { playTick, playChime, playPop } = useSound();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [terminalLines, setTerminalLines] = useState<readonly string[] | null>(
    null,
  );
  const [terminalCmd, setTerminalCmd] = useState<string>("");

  useFocusTrap(open, dialogRef, false);

  useEffect(() => {
    if (!copiedId) return;
    const id = window.setTimeout(() => setCopiedId(null), 1800);
    return () => window.clearTimeout(id);
  }, [copiedId]);

  const copyValue = useCallback(
    async (id: string, value: string) => {
      try {
        if (!navigator.clipboard) return;
        await navigator.clipboard.writeText(value);
        playChime();
        setCopiedId(id);
      } catch {
        // Clipboard permission denied or unavailable.
      }
    },
    [playChime],
  );

  const items: PaletteItem[] = useMemo(() => {
    const runTerm = (cmd: string, lines: readonly string[]) => {
      playPop();
      setTerminalCmd(cmd);
      setTerminalLines(lines);
    };

    const go = (href: string) => {
      playTick();
      onClose();
      router.push(localizeHref(href, locale));
    };

    const projectItems: PaletteItem[] = caseStudies(locale).map((p) => ({
      id: `proj-${p.slug}`,
      group: "Case Studies",
      label: p.title,
      hint: p.subtitle,
      keywords: `${p.title} ${p.category} ${p.stack.join(" ")}`,
      action: () => go(`/projects/${p.slug}`),
    }));

    return [
      ...projectItems,
      {
        id: "nav-research",
        group: "Navigate",
        label: {
          en: "Research & HETDEX",
          hi: "शोध और HETDEX",
          ru: "Исследования и HETDEX",
        }[locale],
        hint: "UT Austin TACC, Rubin Observatory, AI Ethics",
        keywords: "research hetdex tacc nasa rubin policy",
        action: () => go("/research"),
      },
      {
        id: "nav-work",
        group: "Navigate",
        label: { en: "All Work", hi: "सभी प्रोजेक्ट", ru: "Все проекты" }[
          locale
        ],
        hint: "View all 5 engineering & systems tracks",
        keywords: "work projects portfolio",
        action: () => go("/work"),
      },
      {
        id: "nav-archive",
        group: "Navigate",
        label: { en: "Visual Archive", hi: "गैलरी", ru: "Галерея" }[locale],
        hint: "NASA Dragonfly, UNICEF, MUN credentials",
        keywords: "gallery archive nasa unicef mun",
        action: () => go("/gallery"),
      },
      {
        id: "nav-about",
        group: "Navigate",
        label: {
          en: "About & Credentials",
          hi: "परिचय और प्रमाणपत्र",
          ru: "Обо мне и сертификаты",
        }[locale],
        hint: "IIT Madras, OSSU, experience, certifications",
        keywords: "about bio education certifications",
        action: () => go("/about"),
      },
      {
        id: "nav-contact",
        group: "Navigate",
        label: {
          en: "Open Contact Form",
          hi: "संपर्क करें",
          ru: "Написать мне",
        }[locale],
        hint: "Ask about research or a project",
        keywords: "contact email message",
        action: () => {
          playTick();
          onClose();
          if (onOpenContact) onOpenContact();
          else go("/contact");
        },
      },
      {
        id: "copy-email",
        group: "Copy & Identity",
        label: {
          en: "Copy Primary Email",
          hi: "ईमेल कॉपी करें",
          ru: "Копировать почту",
        }[locale],
        hint: SITE.email,
        keywords: "copy email admin mantisdarling",
        action: () => copyValue("copy-email", SITE.email),
      },
      {
        id: "copy-proton",
        group: "Copy & Identity",
        label: {
          en: "Copy Proton Email",
          hi: "Proton ईमेल कॉपी करें",
          ru: "Копировать Proton Mail",
        }[locale],
        hint: "mantisdarling@proton.me",
        keywords: "copy proton email pgp",
        action: () => copyValue("copy-proton", "mantisdarling@proton.me"),
      },
      {
        id: "copy-bio",
        group: "Copy & Identity",
        label: {
          en: "Copy Short Speaker Bio",
          hi: "परिचय कॉपी करें",
          ru: "Копировать биографию",
        }[locale],
        hint: "Formatted academic & engineering bio",
        keywords: "copy bio speaker summary academic",
        action: () => copyValue("copy-bio", SPEAKER_BIO),
      },
      {
        id: "copy-citation",
        group: "Copy & Identity",
        label: {
          en: "Copy Citation (BibTeX / ORCID)",
          hi: "संदर्भ कॉपी करें",
          ru: "Копировать ссылку",
        }[locale],
        hint: "mantisdarling2026 BibTeX entry",
        keywords: "copy citation bibtex orcid academic",
        action: () => copyValue("copy-citation", PROFILE_CITATION),
      },
      {
        id: "download-cv",
        group: "Navigate",
        label: {
          en: "Download CV (PDF)",
          hi: "सीवी डाउनलोड करें (PDF)",
          ru: "Скачать резюме (PDF)",
        }[locale],
        hint: "English · 1 page",
        keywords: "download cv resume pdf summary",
        action: () => {
          const a = document.createElement("a");
          a.href = "/mantis-dave-cv.pdf";
          a.download = "mantis-dave-cv.pdf";
          a.click();
          onClose();
        },
      },
      {
        id: "copy-orcid",
        group: "Copy & Identity",
        label: {
          en: "Copy ORCID Research ID",
          hi: "ORCID कॉपी करें",
          ru: "Копировать ORCID",
        }[locale],
        hint: "0009-0004-6916-3526",
        keywords: "copy orcid research id",
        action: () => copyValue("copy-orcid", SITE.orcid),
      },
      {
        id: "copy-github",
        group: "Copy & Identity",
        label: {
          en: "Copy GitHub Profile URL",
          hi: "GitHub लिंक कॉपी करें",
          ru: "Копировать ссылку GitHub",
        }[locale],
        hint: "github.com/mantisdarling",
        keywords: "copy github profile",
        action: () => copyValue("copy-github", SITE.github),
      },
      {
        id: "cmd-whoami",
        group: "Terminal",
        label: "$ whoami",
        hint: "Display identity, research affiliations & callsign",
        keywords: "whoami terminal command identity",
        action: () => runTerm("whoami", TERMINAL_OUTPUTS.whoami!),
      },
      {
        id: "cmd-neofetch",
        group: "Terminal",
        label: "$ neofetch",
        hint: "Display system overview & architecture summary",
        keywords: "neofetch terminal system info",
        action: () => runTerm("neofetch", TERMINAL_OUTPUTS.neofetch!),
      },
      {
        id: "cmd-specs",
        group: "Terminal",
        label: "$ specs",
        hint: "Inspect runtime, Postgres, Redis & QStash stack",
        keywords: "specs system architecture stack",
        action: () => runTerm("specs", TERMINAL_OUTPUTS.specs!),
      },
      {
        id: "cmd-top",
        group: "Terminal",
        label: "$ scroll --top",
        hint: "Return smoothly to Hero & Darling",
        keywords: "top replay scroll hero",
        action: () => {
          playTick();
          onClose();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    ];
  }, [locale, copyValue, onClose, onOpenContact, playPop, playTick, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setQuery("");
        setActiveIdx(0);
        setTerminalLines(null);
        onClose();
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onGlobalKey);
    };
  }, [open, onClose]);

  const handleClose = () => {
    setQuery("");
    setActiveIdx(0);
    setTerminalLines(null);
    onClose();
  };

  if (!open) return null;

  const safeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      handleClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0,
      );
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const raw = query.trim().toLowerCase();
      if (raw === "clear") {
        setTerminalLines(null);
        setQuery("");
        return;
      }
      if (Object.prototype.hasOwnProperty.call(TERMINAL_OUTPUTS, raw)) {
        playPop();
        setTerminalCmd(raw);
        setTerminalLines(TERMINAL_OUTPUTS[raw]!);
        return;
      }
      const target = filtered[safeIdx];
      if (target) target.action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/25 px-4 pt-[12vh] backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={handleClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-xl overflow-hidden rounded-[1.5rem] border border-black/[0.08] bg-white text-[#161615] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        {/* Search / command input */}
        <div className="flex items-center gap-3 border-b border-[#ebebe7] px-4 py-3.5">
          <Search size={16} className="shrink-0 text-[#686864]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder={
              {
                en: "Search projects and commands",
                hi: "प्रोजेक्ट और कमांड खोजें",
                ru: "Поиск проектов и команд",
              }[locale]
            }
            aria-label="Search commands and pages"
            className="w-full rounded-md bg-transparent text-[14px] text-[#161615] placeholder:text-[#686864] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#009dff]"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close command palette"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#686864] transition-colors hover:bg-[#efefeb] hover:text-[#161615]"
          >
            <X size={15} />
          </button>
        </div>

        {/* Optional terminal output panel */}
        {terminalLines && (
          <div className="border-b border-[#ebebe7] bg-[#161615] px-3 py-3 font-mono text-[10px] leading-[1.55] text-white/90 sm:px-4 sm:py-3.5 sm:text-[11px] sm:leading-[1.6]">
            <div className="mb-1.5 flex items-center justify-between text-white/50">
              <span>$ {terminalCmd}</span>
              <button
                type="button"
                onClick={() => setTerminalLines(null)}
                className="text-[10px] hover:text-white"
              >
                clear
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre">
              {terminalLines.join("\n")}
            </pre>
          </div>
        )}

        {/* Filtered results list */}
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-[13px] text-[#686864]">
              No matching commands. Try{" "}
              <span className="font-mono text-[#161615]">whoami</span>,{" "}
              <span className="font-mono text-[#161615]">neofetch</span>, or{" "}
              <span className="font-mono text-[#161615]">NeuroSched</span>.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === safeIdx;
              const isCopied = copiedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={item.action}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isSelected ? "bg-[#f5f5f2]" : "hover:bg-[#f5f5f2]/60"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="shrink-0 rounded-md bg-[#efefeb] px-2 py-0.5 font-mono text-[10px] text-[#686864]">
                      {item.group === "Case Studies"
                        ? "WORK"
                        : item.group === "Copy & Identity"
                          ? "COPY"
                          : item.group === "Terminal"
                            ? "CMD"
                            : "GO"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[#161615]">
                        {item.label}
                      </p>
                      <p className="truncate text-[11px] text-[#686864]">
                        {item.hint}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-[#686864]">
                    {isCopied ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#161615]">
                        <Check size={13} /> Copied
                      </span>
                    ) : item.group === "Copy & Identity" ? (
                      <Copy size={13} />
                    ) : item.group === "Terminal" ? (
                      <Terminal size={13} />
                    ) : (
                      <ArrowUpRight size={14} />
                    )}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Footer keyboard hints */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ebebe7] bg-[#f5f5f2]/60 px-4 py-2 font-mono text-[10px] text-[#686864]">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft size={10} /> run
            </span>
            <span>esc close</span>
          </div>
          <span>Cmd+K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}
