import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, FileText, Mail, MapPin, Mic, Phone } from "lucide-react";
import { ANDREAS_PROFILE, type Language } from "./data/andreasProfile";
import { useSokrateLive } from "./hooks/useSokrateLive";
import { SokrateConsole } from "./components/SokrateConsole";

const NAV_COPY = {
  en: {
    profile: "Profile",
    experience: "Experience",
    education: "Education",
    leadership: "Leadership",
    contact: "Contact",
    ctaIdle: "Talk to Sokrate",
    ctaActive: "End Session",
  },
  fr: {
    profile: "Profil",
    experience: "Expériences",
    education: "Formation",
    leadership: "Associations",
    contact: "Contact",
    ctaIdle: "Parler à Sokrate",
    ctaActive: "Terminer",
  },
};

export default function App() {
  const [lang, setLang] = useState<Language>("en");
  const [highlightedSection, setHighlightedSection] = useState<string | null>(
    null
  );
  const highlightTimeoutRef = useRef<number | null>(null);
  const sokrateAnchorRef = useRef<HTMLDivElement | null>(null);

  const handleFocusSection = useCallback((section: string) => {
    const normalized = section.toLowerCase().trim();
    const targetEl = document.getElementById(normalized);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      setHighlightedSection(normalized);
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
      highlightTimeoutRef.current = window.setTimeout(() => {
        setHighlightedSection(null);
      }, 4500);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const {
    status,
    isMuted,
    isSpeaking,
    audioLevel,
    errorMessage,
    transcripts,
    connect,
    disconnect,
    toggleMute,
    sendTextPrompt,
    clearTranscripts,
  } = useSokrateLive({
    lang,
    onFocusSection: handleFocusSection,
  });

  const isLiveActive = status === "connected" || status === "connecting";

  const handleHeaderAction = () => {
    if (isLiveActive) {
      disconnect();
    } else {
      sokrateAnchorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      void connect();
    }
  };

  const nav = NAV_COPY[lang];

  const sectionHighlightClass = (id: string) =>
    highlightedSection === id
      ? "rounded-xl bg-[#EFEAE0]/55 ring-1 ring-[#1B3044]/30 transition-colors duration-200"
      : "transition-colors duration-200";

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#191816]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#191816]/10 bg-[#F7F4EE]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#profile"
            className="font-display text-2xl font-semibold tracking-tight text-[#191816] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B3044]"
          >
            {ANDREAS_PROFILE.fullName}
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#56524B]"
          >
            <a
              href="#profile"
              className="whitespace-nowrap shrink-0 hover:text-[#191816] hover:underline underline-offset-4 transition-colors"
            >
              {nav.profile}
            </a>
            <a
              href="#experience"
              className="whitespace-nowrap shrink-0 hover:text-[#191816] hover:underline underline-offset-4 transition-colors"
            >
              {nav.experience}
            </a>
            <a
              href="#education"
              className="whitespace-nowrap shrink-0 hover:text-[#191816] hover:underline underline-offset-4 transition-colors"
            >
              {nav.education}
            </a>
            <a
              href="#leadership"
              className="whitespace-nowrap shrink-0 hover:text-[#191816] hover:underline underline-offset-4 transition-colors"
            >
              {nav.leadership}
            </a>
            <a
              href="#contact"
              className="whitespace-nowrap shrink-0 hover:text-[#191816] hover:underline underline-offset-4 transition-colors"
            >
              {nav.contact}
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleHeaderAction}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3044] ${
                isLiveActive
                  ? "bg-[#191816] text-[#F7F4EE] hover:bg-[#33302C]"
                  : "bg-[#1B3044] text-[#F7F4EE] hover:bg-[#122231]"
              }`}
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isLiveActive ? nav.ctaActive : nav.ctaIdle}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6">
        {/* Hero Split */}
        <section
          id="profile"
          className={`py-12 lg:py-16 ${sectionHighlightClass("profile")}`}
        >
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Editorial Introduction */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#56524B]">
                  {ANDREAS_PROFILE.contact.location}
                  <span aria-hidden="true"> · </span>
                  {ANDREAS_PROFILE.title[lang]}
                </p>

                <h1 className="font-display text-balance mt-4 text-[clamp(2.5rem,4.4vw,3.85rem)] leading-[1.06] font-semibold tracking-tight text-[#191816]">
                  {lang === "fr"
                    ? "L'ingénierie d'affaires au service de l'événementiel."
                    : "Commercial precision for high-stakes events."}
                </h1>

                <p className="mt-6 max-w-[60ch] text-[15px] sm:text-base leading-[1.7] text-[#56524B]">
                  {ANDREAS_PROFILE.summary[lang]}
                </p>

                {/* Interactive Language Filter Tabs (functional segmented control) */}
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <div
                    role="group"
                    aria-label="Display Language"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#191816]/12 bg-[#EFEAE0]/70 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        lang === "en"
                          ? "bg-[#F7F4EE] text-[#191816] shadow-xs"
                          : "text-[#56524B] hover:text-[#191816]"
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang("fr")}
                      className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                        lang === "fr"
                          ? "bg-[#F7F4EE] text-[#191816] shadow-xs"
                          : "text-[#56524B] hover:text-[#191816]"
                      }`}
                    >
                      Français
                    </button>
                  </div>

                  <a
                    href={ANDREAS_PROFILE.contact.cvPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-[#1B3044] underline-offset-4 hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {lang === "fr" ? "Télécharger le CV (PDF)" : "View Full CV (PDF)"}
                    </span>
                  </a>

                  <a
                    href={ANDREAS_PROFILE.contact.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-medium text-[#56524B] underline-offset-4 hover:text-[#191816] hover:underline"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="mt-10 border-t border-[#191816]/10 pt-5 text-xs text-[#56524B]">
                <span>
                  {lang === "fr"
                    ? "En poste actuellement : "
                    : "Current position: "}
                </span>
                <span className="font-semibold text-[#191816]">
                  Sodexo Live &amp; Prestige
                </span>
                <span aria-hidden="true"> · </span>
                <span>
                  {lang === "fr"
                    ? "Commercial sur site (Paris)"
                    : "On-Site Event Sales Executive (Paris)"}
                </span>
              </div>
            </div>

            {/* Right Column: Sokrate Gemini 4 Live Studio */}
            <div ref={sokrateAnchorRef} className="lg:col-span-6">
              <SokrateConsole
                lang={lang}
                status={status}
                isMuted={isMuted}
                isSpeaking={isSpeaking}
                audioLevel={audioLevel}
                errorMessage={errorMessage}
                transcripts={transcripts}
                onStart={() => void connect()}
                onStop={disconnect}
                onToggleMute={toggleMute}
                onSendPrompt={(text) => void sendTextPrompt(text)}
                onClearTranscripts={clearTranscripts}
              />
            </div>
          </div>

          {/* Full-width 4-Column Metrics Strip below the split */}
          <div className="mt-12 grid grid-cols-2 border-y border-[#191816]/12 lg:grid-cols-4">
            {ANDREAS_PROFILE.keyMetrics.map((metric, idx) => (
              <div
                key={metric.value}
                className={`py-6 ${
                  idx > 0 ? "lg:border-l lg:border-[#191816]/10 lg:pl-6" : ""
                } ${idx % 2 === 1 ? "border-l border-[#191816]/10 pl-6 lg:border-l" : "pr-4"} ${
                  idx >= 2 ? "border-t border-[#191816]/10 lg:border-t-0" : ""
                }`}
              >
                <div className="font-display text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight text-[#191816]">
                  {metric.value}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#56524B]">
                  {metric.label[lang]}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 01. Experience */}
        <section
          id="experience"
          className={`scroll-mt-24 py-14 px-2 ${sectionHighlightClass("experience")}`}
        >
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#191816]">
              {lang === "fr"
                ? "01. Expériences Professionnelles"
                : "01. Professional Experience"}
            </h2>
            <p className="text-xs text-[#56524B]">
              {lang === "fr"
                ? "Événementiel · Grande distribution · Marketing"
                : "Events · Retail Management · Marketing"}
            </p>
          </div>

          <div className="divide-y divide-[#191816]/10 border-t border-[#191816]/10">
            {ANDREAS_PROFILE.experiences.map((exp) => (
              <article
                key={exp.id}
                className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <h3 className="text-base font-semibold text-[#191816]">
                    {exp.company}
                  </h3>
                  <p className="mt-1 text-xs text-[#56524B]">
                    {exp.location}
                    <span aria-hidden="true"> · </span>
                    {exp.contractType[lang]}
                  </p>
                  <p className="mt-1 text-xs tabular-nums font-medium text-[#1B3044]">
                    {exp.period[lang]}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h4 className="font-display text-2xl font-semibold text-[#191816]">
                    {exp.role[lang]}
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#56524B]">
                    {exp.highlights[lang].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#191816]/45"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 02. Education */}
        <section
          id="education"
          className={`scroll-mt-24 border-t border-[#191816]/10 py-14 px-2 ${sectionHighlightClass("education")}`}
        >
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#191816]">
              {lang === "fr" ? "02. Formation Académique" : "02. Education"}
            </h2>
            <p className="text-xs text-[#56524B]">
              {lang === "fr"
                ? "Commerce International & Ingénierie d'Affaires"
                : "International Trade & Business Engineering"}
            </p>
          </div>

          <div className="divide-y divide-[#191816]/10 border-t border-[#191816]/10">
            {ANDREAS_PROFILE.education.map((edu) => (
              <article
                key={edu.id}
                className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <h3 className="text-base font-semibold text-[#191816]">
                    {edu.institution}
                  </h3>
                  <p className="mt-1 text-xs text-[#56524B]">{edu.location}</p>
                  <p className="mt-1 text-xs tabular-nums font-medium text-[#1B3044]">
                    {edu.period}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h4 className="font-display text-2xl font-semibold text-[#191816]">
                    {edu.degree[lang]}
                  </h4>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#56524B]">
                    {edu.details[lang].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#191816]/45"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 03. Leadership & Associations */}
        <section
          id="leadership"
          className={`scroll-mt-24 border-t border-[#191816]/10 py-14 px-2 ${sectionHighlightClass("leadership")}`}
        >
          <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#191816]">
              {lang === "fr"
                ? "03. Engagement Associatif & Leadership"
                : "03. Leadership & Associations"}
            </h2>
            <p className="text-xs text-[#56524B]">
              {lang === "fr"
                ? "Trois mandats de Président à Lyon"
                : "Three consecutive student presidencies"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {ANDREAS_PROFILE.leadership.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#191816]/12 bg-[#EFEAE0]/50 p-6"
              >
                <div>
                  <p className="text-xs font-medium text-[#56524B]">
                    {item.role[lang]}
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{item.period}</span>
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#191816]">
                    {item.organization}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#56524B]">
                    {item.summary[lang]}
                  </p>
                </div>

                <p className="mt-6 border-t border-[#191816]/10 pt-3 text-xs text-[#56524B]">
                  {item.scope}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 04. Skills, Languages & Interests */}
        <section
          id="skills"
          className={`scroll-mt-24 border-t border-[#191816]/10 py-14 px-2 ${sectionHighlightClass("skills")}`}
        >
          <div className="mb-10">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#191816]">
              {lang === "fr"
                ? "04. Compétences, Langues & Centres d'intérêt"
                : "04. Competencies, Languages & Interests"}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#191816]">
                {lang === "fr" ? "Compétences clés" : "Core Competencies"}
              </h3>
              <ul className="mt-4 space-y-2.5 border-t border-[#191816]/10 pt-4 text-sm text-[#56524B]">
                {ANDREAS_PROFILE.skills[lang].map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#191816]">
                {lang === "fr" ? "Langues" : "Languages"}
              </h3>
              <ul className="mt-4 space-y-3 border-t border-[#191816]/10 pt-4 text-sm">
                {ANDREAS_PROFILE.languages.map((language) => (
                  <li
                    key={language.name.en}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <span className="font-medium text-[#191816]">
                      {language.name[lang]}
                    </span>
                    <span className="text-xs text-[#56524B]">
                      {language.level[lang]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#191816]">
                {lang === "fr" ? "Centres d'intérêt" : "Interests"}
              </h3>
              <ul className="mt-4 space-y-2.5 border-t border-[#191816]/10 pt-4 text-sm text-[#56524B]">
                {ANDREAS_PROFILE.interests[lang].map((interest) => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 05. Direct Contact */}
        <section
          id="contact"
          className={`scroll-mt-24 border-t border-[#191816]/12 py-14 px-2 ${sectionHighlightClass("contact")}`}
        >
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-balance text-3xl sm:text-4xl font-semibold tracking-tight text-[#191816]">
                {lang === "fr"
                  ? "Échanger avec Andreas Socratous"
                  : "Connect with Andreas Socratous"}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#56524B]">
                {lang === "fr"
                  ? "Disponible pour échanger sur le développement commercial, l'événementiel de prestige et les opportunités internationales."
                  : "Open to connecting regarding commercial strategy, luxury & corporate event production, and international opportunities."}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    sokrateAnchorRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                    void sendTextPrompt(
                      lang === "fr"
                        ? "Résume-moi les raisons de rencontrer Andreas et comment le contacter."
                        : "Summarize why a recruiter should meet Andreas and share his contact details."
                    );
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B3044] px-4 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:bg-[#122231]"
                >
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {lang === "fr"
                      ? "Demander le pitch à Sokrate"
                      : "Ask Sokrate for an Executive Pitch"}
                  </span>
                </button>

                <a
                  href={ANDREAS_PROFILE.contact.cvPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-[#191816]/16 bg-[#EFEAE0]/60 px-4 py-2 text-xs font-medium text-[#191816] transition-colors hover:bg-[#EFEAE0]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === "fr" ? "Ouvrir le CV PDF" : "Open CV PDF"}</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              <a
                href={`mailto:${ANDREAS_PROFILE.contact.email}`}
                className="flex items-start gap-3 rounded-xl border border-[#191816]/12 bg-[#EFEAE0]/45 p-5 transition-colors hover:border-[#1B3044]/35"
              >
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3044]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#56524B]">Email</p>
                  <p className="mt-1 truncate text-sm font-medium text-[#191816]">
                    {ANDREAS_PROFILE.contact.email}
                  </p>
                </div>
              </a>

              <a
                href={`tel:${ANDREAS_PROFILE.contact.phone.replace(/\s+/g, "")}`}
                className="flex items-start gap-3 rounded-xl border border-[#191816]/12 bg-[#EFEAE0]/45 p-5 transition-colors hover:border-[#1B3044]/35"
              >
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3044]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#56524B]">
                    {lang === "fr" ? "Téléphone" : "Phone"}
                  </p>
                  <p className="mt-1 text-sm tabular-nums font-medium text-[#191816]">
                    {ANDREAS_PROFILE.contact.phone}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3 rounded-xl border border-[#191816]/12 bg-[#EFEAE0]/45 p-5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3044]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#56524B]">
                    {lang === "fr" ? "Localisation" : "Location"}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#191816]">
                    {ANDREAS_PROFILE.contact.location}
                  </p>
                </div>
              </div>

              <a
                href={ANDREAS_PROFILE.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 rounded-xl border border-[#191816]/12 bg-[#EFEAE0]/45 p-5 transition-colors hover:border-[#1B3044]/35"
              >
                <ArrowUpRight
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1B3044]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#56524B]">LinkedIn</p>
                  <p className="mt-1 truncate text-sm font-medium text-[#191816]">
                    Andreas Socratous
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#191816]/10 py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#56524B] sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {ANDREAS_PROFILE.fullName}
            <span aria-hidden="true"> · </span>
            {lang === "fr"
              ? "Assistant vocal Sokrate"
              : "Sokrate Voice Advocate"}
          </p>
          <div className="flex items-center gap-6">
            <a
              href={ANDREAS_PROFILE.contact.cvPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#191816] hover:underline underline-offset-4"
            >
              CV (PDF)
            </a>
            <a
              href={ANDREAS_PROFILE.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#191816] hover:underline underline-offset-4"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
