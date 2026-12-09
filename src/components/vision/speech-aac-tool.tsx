"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Edit3,
  Maximize2,
  MessageSquareText,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { useLocale } from "@/context/locale-context";
import {
  AAC_CATEGORY_ORDER,
  addCustomAacPhrase,
  deleteCustomAacPhrase,
  loadCustomAacPhrases,
  loadEmergencyCardInfo,
  reorderCustomAacPhrase,
  saveCustomAacPhrases,
  saveEmergencyCardInfo,
  updateCustomAacPhrase,
  type AacCategoryId,
  type CustomAacPhrase,
} from "@/data/services/aac-storage";
import { speakText, stopSpeaking } from "@/data/services/speech-service";
import { AAC_BOARD_COPY } from "@/i18n/aac-dict";
import { PLAIN_LANGUAGE_COPY } from "@/i18n/plain-language-dict";
import { UndoToastBanner } from "@/components/layout/undo-toast-banner";

export function SpeechAacTool() {
  const { locale } = useLocale();
  const copy = AAC_BOARD_COPY[locale];
  const plainCopy = PLAIN_LANGUAGE_COPY[locale];

  const [speechLang, setSpeechLang] = useState("de-DE");
  const [activeCategory, setActiveCategory] = useState<AacCategoryId | "all">("all");
  const [customText, setCustomText] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Fullscreen "Show Card" modal state
  const [bigCard, setBigCard] = useState<{
    mainText: string;
    subText?: string;
    urgent?: boolean;
  } | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const closeBigCardBtnRef = useRef<HTMLButtonElement>(null);

  // Personal Emergency Card state (saved locally)
  const [emergencyInfo, setEmergencyInfo] = useState("");
  const [editingEmergency, setEditingEmergency] = useState(false);
  const [emergencyDraft, setEmergencyDraft] = useState("");

  // User's own phrases CRUD (saved locally)
  const [myPhrases, setMyPhrases] = useState<CustomAacPhrase[]>([]);
  const [newPhraseText, setNewPhraseText] = useState("");
  const [newPhraseLabel, setNewPhraseLabel] = useState("");
  const [newPhraseCategory, setNewPhraseCategory] =
    useState<AacCategoryId>("behoerde");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editLabel, setEditLabel] = useState("");
  const [editCategory, setEditCategory] = useState<AacCategoryId>("behoerde");
  const [deletedUndo, setDeletedUndo] = useState<{
    phrase: CustomAacPhrase;
    index: number;
  } | null>(null);

  useEffect(() => {
    setMyPhrases(loadCustomAacPhrases());
    const savedInfo = loadEmergencyCardInfo();
    setEmergencyInfo(savedInfo);
    setEmergencyDraft(savedInfo);
    return () => stopSpeaking();
  }, []);

  // Escape closes fullscreen "Show Card" and restores focus to trigger
  useEffect(() => {
    if (!bigCard) return;
    closeBigCardBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        stopSpeaking();
        setIsSpeaking(false);
        setBigCard(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [bigCard]);

  const speakPhrase = (text: string) => {
    if (!text.trim()) return;
    speakText(text, {
      lang: speechLang,
      rate: 0.92,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const openBigCard = (
    mainText: string,
    subText?: string,
    urgent?: boolean,
    trigger?: HTMLElement | null
  ) => {
    lastTriggerRef.current = trigger ?? null;
    setBigCard({ mainText, subText, urgent });
  };

  const emergencyFullText = emergencyInfo
    ? `${copy.emergencyCardPrefix} ${emergencyInfo}`
    : copy.emergencyCardPrefix;

  const handleSaveEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emergencyDraft.trim();
    setEmergencyInfo(cleaned);
    saveEmergencyCardInfo(cleaned);
    setEditingEmergency(false);
  };

  const handleAddPhrase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhraseText.trim()) return;
    const next = addCustomAacPhrase(myPhrases, {
      category: newPhraseCategory,
      text: newPhraseText,
      label: newPhraseLabel,
    });
    setMyPhrases(next);
    saveCustomAacPhrases(next);
    setNewPhraseText("");
    setNewPhraseLabel("");
  };

  const startEdit = (phrase: CustomAacPhrase) => {
    setEditingId(phrase.id);
    setEditText(phrase.text);
    setEditLabel(phrase.label ?? "");
    setEditCategory(phrase.category);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editText.trim()) return;
    const next = updateCustomAacPhrase(myPhrases, editingId, {
      text: editText,
      label: editLabel,
      category: editCategory,
    });
    setMyPhrases(next);
    saveCustomAacPhrases(next);
    setEditingId(null);
  };

  const handleDeletePhrase = (id: string) => {
    const idx = myPhrases.findIndex((p) => p.id === id);
    const removed = idx >= 0 ? myPhrases[idx] : null;
    const next = deleteCustomAacPhrase(myPhrases, id);
    setMyPhrases(next);
    saveCustomAacPhrases(next);
    if (editingId === id) setEditingId(null);
    if (removed) {
      setDeletedUndo({ phrase: removed, index: idx });
    }
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    const next = [...myPhrases];
    const insertAt = Math.min(deletedUndo.index, next.length);
    next.splice(insertAt, 0, deletedUndo.phrase);
    setMyPhrases(next);
    saveCustomAacPhrases(next);
    setDeletedUndo(null);
  };

  const handleReorder = (id: string, dir: "up" | "down") => {
    const next = reorderCustomAacPhrase(myPhrases, id, dir);
    setMyPhrases(next);
    saveCustomAacPhrases(next);
  };

  const handleInsertSuggestion = (word: string) => {
    setCustomText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return word;
      return `${trimmed} ${word}`;
    });
  };

  const filteredBuiltIn = useMemo(() => {
    if (activeCategory === "all") return copy.phrases;
    return copy.phrases.filter((p) => p.category === activeCategory);
  }, [activeCategory, copy.phrases]);

  const filteredCustom = useMemo(() => {
    if (activeCategory === "all") return myPhrases;
    return myPhrases.filter((p) => p.category === activeCategory);
  }, [activeCategory, myPhrases]);

  return (
    <section className="space-y-6">
      {/* Header + Speech Language Selector + Offline Badge */}
      <div className="rounded-2xl border-4 border-[#0F2942] bg-[#0F2942] p-4 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2.5 text-2xl font-extrabold">
              <MessageSquareText
                className="h-7 w-7 shrink-0 text-teal-300"
                aria-hidden="true"
              />
              <span>{copy.title}</span>
            </h2>
            <p className="mt-2 max-w-3xl text-base text-slate-100">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-300/60 bg-teal-900/60 px-3 py-1 text-xs font-extrabold text-teal-100">
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.offlineBadge}</span>
            </span>

            <div className="flex items-center gap-2">
              <label
                htmlFor="aac-speech-lang"
                className="text-xs font-bold text-teal-200"
              >
                {copy.speechLangLabel}:
              </label>
              <select
                id="aac-speech-lang"
                value={speechLang}
                onChange={(e) => setSpeechLang(e.target.value)}
                className="min-h-11 rounded-xl border border-white/40 bg-[#091A2B] px-3 text-xs font-extrabold text-white"
              >
                <option value="de-DE">Deutsch (de-DE)</option>
                <option value="en-US">English (en-US)</option>
                <option value="ar-SA">العربية (ar-SA)</option>
                <option value="uk-UA">Українська (uk-UA)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Emergency Card ("Ich kann nicht sprechen. Bitte lesen Sie: ...") */}
      <div className="rounded-2xl border-4 border-red-700 bg-red-50 p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-red-950">
            <ShieldAlert className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <span>{copy.emergencyCardTitle}</span>
          </h3>

          <button
            type="button"
            onClick={() => {
              setEmergencyDraft(emergencyInfo);
              setEditingEmergency((v) => !v);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-red-700 bg-white px-3 text-xs font-extrabold text-red-900 hover:bg-red-100"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.emergencyCardEditBtn}</span>
          </button>
        </div>

        <p className="mt-3 rounded-xl border border-red-300 bg-white p-3.5 text-base font-extrabold text-red-950">
          {emergencyFullText}
        </p>

        {editingEmergency && (
          <form onSubmit={handleSaveEmergency} className="mt-3 space-y-2.5">
            <label htmlFor="aac-emergency-input" className="sr-only">
              {copy.emergencyCardTitle}
            </label>
            <textarea
              id="aac-emergency-input"
              rows={2}
              value={emergencyDraft}
              onChange={(e) => setEmergencyDraft(e.target.value)}
              placeholder={copy.emergencyCardPlaceholder}
              className="w-full rounded-xl border-2 border-red-700 bg-white p-3 text-sm font-semibold text-[#0F2942]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-red-900">
                {copy.emergencyCardSavedHint}
              </span>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-red-700 px-4 text-xs font-extrabold text-white hover:bg-red-800"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{copy.emergencyCardSaveBtn}</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={(e) =>
              openBigCard(emergencyFullText, undefined, true, e.currentTarget)
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-700 px-4 text-xs font-extrabold text-white hover:bg-red-800"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.showCardBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => speakPhrase(emergencyFullText)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-red-700 bg-white px-4 text-xs font-extrabold text-red-950 hover:bg-red-100"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.speakBtn}</span>
          </button>
        </div>
      </div>

      {/* 6 Categories Filter + Phrase Board */}
      <div className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <div
          role="group"
          aria-label={copy.phraseCategoryLabel}
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            aria-pressed={activeCategory === "all"}
            className={`min-h-11 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
              activeCategory === "all"
                ? "border-[#0F2942] bg-[#0F2942] text-white"
                : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#0F2942]"
            }`}
          >
            {copy.allCategories}
          </button>
          {AAC_CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`min-h-11 rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
                activeCategory === cat
                  ? cat === "notfall"
                    ? "border-red-700 bg-red-700 text-white"
                    : "border-[#008080] bg-[#008080] text-white"
                  : "border-slate-300 bg-slate-50 text-[#0F2942] hover:border-[#008080]"
              }`}
            >
              {copy.categories[cat]}
            </button>
          ))}
        </div>

        {/* Phrase Cards Grid (Built-in + Custom in selected category) */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCustom.map((phrase) => (
            <div
              key={phrase.id}
              className={`flex min-h-32 flex-col justify-between rounded-2xl border-2 p-4 ${
                phrase.urgent
                  ? "border-red-700 bg-red-50 text-red-950"
                  : "border-[#008080] bg-teal-50/50 text-[#0F2942]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded-full bg-[#008080] px-2 py-0.5 text-[10px] font-extrabold text-white">
                    {copy.customBadge} · {copy.categories[phrase.category]}
                  </span>
                </div>
                {phrase.label && (
                  <p className="mt-1.5 text-xs font-extrabold">{phrase.label}</p>
                )}
                <p className="mt-1.5 rounded-lg bg-white px-2.5 py-2 text-sm font-bold text-[#0F2942]">
                  {phrase.text}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakPhrase(phrase.text)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F2942] px-3 text-xs font-extrabold text-white hover:bg-[#008080]"
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.speakBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) =>
                    openBigCard(
                      phrase.text,
                      phrase.label,
                      phrase.urgent,
                      e.currentTarget
                    )
                  }
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.showCardBtn}</span>
                </button>
              </div>
            </div>
          ))}

          {filteredBuiltIn.map((phrase) => (
            <div
              key={phrase.id}
              className={`flex min-h-32 flex-col justify-between rounded-2xl border-2 p-4 ${
                phrase.urgent
                  ? "border-red-700 bg-red-50 text-red-950"
                  : "border-slate-300 bg-slate-50 text-[#0F2942]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-600">
                    {copy.categories[phrase.category]}
                  </span>
                  {phrase.urgent && (
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-red-700"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Optional openly-licensed pictogram slot (only rendered if configured) */}
                {phrase.pictogramUrl && (
                  <img
                    src={phrase.pictogramUrl}
                    alt={phrase.translation}
                    className="mt-2 h-14 w-14 rounded-lg border border-slate-200 bg-white object-contain p-1"
                  />
                )}

                <p className="mt-1 text-sm font-extrabold leading-snug">
                  {phrase.translation}
                </p>
                <p
                  dir="ltr"
                  className="mt-2 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-bold text-slate-800"
                >
                  {phrase.germanText}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakPhrase(phrase.germanText)}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-extrabold text-white ${
                    phrase.urgent
                      ? "bg-red-700 hover:bg-red-800"
                      : "bg-[#0F2942] hover:bg-[#008080]"
                  }`}
                >
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.speakBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) =>
                    openBigCard(
                      phrase.germanText,
                      phrase.translation,
                      phrase.urgent,
                      e.currentTarget
                    )
                  }
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-[#0F2942] bg-white px-3 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.showCardBtn}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Type-to-Speak with Word Suggestions & Quick Phrases */}
      <div className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm sm:p-6">
        <label
          htmlFor="aac-custom-input"
          className="block text-lg font-extrabold text-[#0F2942]"
        >
          {copy.typeToSpeakTitle}
        </label>

        {/* Word Suggestions Chips */}
        <div className="mt-2.5">
          <span className="block text-xs font-bold text-slate-600">
            {copy.suggestionsLabel}
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {copy.wordSuggestions.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => handleInsertSuggestion(word)}
                className="min-h-11 rounded-xl border border-[#008080] bg-teal-50 px-3 text-xs font-extrabold text-[#0F2942] hover:bg-teal-100"
              >
                + {word}
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="aac-custom-input"
          rows={3}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder={copy.typeToSpeakPlaceholder}
          className="mt-3 w-full rounded-xl border-2 border-slate-300 p-4 text-lg font-semibold text-[#0F2942]"
        />

        <div className="mt-3 flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={!customText.trim()}
            onClick={() => speakPhrase(customText)}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F2942] px-5 text-sm font-extrabold text-white transition hover:bg-[#008080] disabled:opacity-50"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
            <span>{copy.speakBtn}</span>
          </button>

          <button
            type="button"
            disabled={!customText.trim()}
            onClick={(e) =>
              openBigCard(customText.trim(), undefined, false, e.currentTarget)
            }
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#0F2942] bg-white px-5 text-sm font-extrabold text-[#0F2942] transition hover:bg-slate-100 disabled:opacity-50"
          >
            <Maximize2 className="h-5 w-5" aria-hidden="true" />
            <span>{copy.showCardBtn}</span>
          </button>

          {customText && (
            <button
              type="button"
              onClick={() => setCustomText("")}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border-2 border-slate-300 bg-white px-4 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.clearTextBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Manage User's Own Phrases (Add / Edit / Reorder / Delete, Local Storage) */}
      <div className="rounded-2xl border-2 border-[#0F2942] bg-white p-4 shadow-sm sm:p-6">
        <h3 className="text-lg font-extrabold text-[#0F2942]">
          {copy.myPhrasesTitle}
        </h3>

        {deletedUndo && (
          <div className="mt-3">
            <UndoToastBanner
              message={plainCopy.confirmedPhraseDeleted}
              onUndo={handleUndoDelete}
              onDismiss={() => setDeletedUndo(null)}
            />
          </div>
        )}

        {/* Add New Phrase Form */}
        <form
          onSubmit={handleAddPhrase}
          className="mt-3 grid gap-3 rounded-xl border border-slate-300 bg-slate-50 p-4 sm:grid-cols-12"
        >
          <div className="sm:col-span-4">
            <label
              htmlFor="new-aac-category"
              className="block text-xs font-extrabold text-[#0F2942]"
            >
              {copy.phraseCategoryLabel}
            </label>
            <select
              id="new-aac-category"
              value={newPhraseCategory}
              onChange={(e) =>
                setNewPhraseCategory(e.target.value as AacCategoryId)
              }
              className="mt-1 min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-bold text-[#0F2942]"
            >
              {AAC_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {copy.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="new-aac-label"
              className="block text-xs font-extrabold text-[#0F2942]"
            >
              {copy.phraseShortLabel}
            </label>
            <input
              id="new-aac-label"
              type="text"
              value={newPhraseLabel}
              onChange={(e) => setNewPhraseLabel(e.target.value)}
              placeholder={copy.phraseShortPlaceholder}
              className="mt-1 min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-xs font-bold text-[#0F2942]"
            />
          </div>

          <div className="sm:col-span-8">
            <label
              htmlFor="new-aac-text"
              className="block text-xs font-extrabold text-[#0F2942]"
            >
              {copy.phraseTextLabel}
            </label>
            <input
              id="new-aac-text"
              type="text"
              required
              value={newPhraseText}
              onChange={(e) => setNewPhraseText(e.target.value)}
              placeholder={copy.phraseTextPlaceholder}
              className="mt-1 min-h-11 w-full rounded-xl border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0F2942]"
            />
          </div>

          <div className="flex items-end sm:col-span-4">
            <button
              type="submit"
              disabled={!newPhraseText.trim()}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#008080] px-4 text-xs font-extrabold text-white hover:bg-[#0F2942] disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{copy.addPhraseBtn}</span>
            </button>
          </div>
        </form>

        {/* List of User's Saved Phrases with Reorder / Edit / Delete */}
        {myPhrases.length === 0 ? (
          <p className="mt-3 text-xs font-semibold text-slate-600">
            {copy.myPhrasesEmpty}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {myPhrases.map((phrase, idx) => (
              <li
                key={phrase.id}
                className="rounded-xl border border-slate-300 bg-slate-50 p-3"
              >
                {editingId === phrase.id ? (
                  <form onSubmit={handleSaveEdit} className="space-y-2">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <select
                        aria-label={copy.phraseCategoryLabel}
                        value={editCategory}
                        onChange={(e) =>
                          setEditCategory(e.target.value as AacCategoryId)
                        }
                        className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                      >
                        {AAC_CATEGORY_ORDER.map((cat) => (
                          <option key={cat} value={cat}>
                            {copy.categories[cat]}
                          </option>
                        ))}
                      </select>
                      <input
                        aria-label={copy.phraseShortLabel}
                        type="text"
                        value={editLabel}
                        onChange={(e) => setEditLabel(e.target.value)}
                        placeholder={copy.phraseShortPlaceholder}
                        className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-bold"
                      />
                    </div>
                    <input
                      aria-label={copy.phraseTextLabel}
                      type="text"
                      required
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#008080] px-3 text-xs font-extrabold text-white"
                      >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.saveEditBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-extrabold"
                      >
                        {copy.cancelEditBtn}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="rounded-full bg-[#0F2942] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        {copy.categories[phrase.category]}
                      </span>
                      {phrase.label && (
                        <span className="ms-2 text-xs font-extrabold text-[#0F2942]">
                          {phrase.label}
                        </span>
                      )}
                      <p className="mt-1 break-words text-sm font-bold text-[#0F2942]">
                        {phrase.text}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleReorder(phrase.id, "up")}
                        aria-label={copy.moveUpBtn}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === myPhrases.length - 1}
                        onClick={() => handleReorder(phrase.id, "down")}
                        aria-label={copy.moveDownBtn}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-[#0F2942] hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(phrase)}
                        aria-label={copy.editBtn}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[#0F2942] bg-white px-2.5 text-xs font-extrabold text-[#0F2942] hover:bg-slate-100"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.editBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePhrase(phrase.id)}
                        aria-label={copy.deleteBtn}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-red-700 bg-red-50 px-2.5 text-xs font-extrabold text-red-900 hover:bg-red-100"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>{copy.deleteBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Fullscreen "Show Card" High-Contrast Overlay */}
      {bigCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={copy.showCardBtn}
          className={`fixed inset-0 z-50 flex flex-col justify-between p-5 sm:p-10 ${
            bigCard.urgent
              ? "bg-red-800 text-white"
              : "bg-slate-950 text-yellow-300"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-extrabold uppercase tracking-wide text-white/90">
              {copy.bigCardHint}
            </span>
            <button
              ref={closeBigCardBtnRef}
              type="button"
              onClick={() => {
                stopSpeaking();
                setIsSpeaking(false);
                setBigCard(null);
              }}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border-2 border-white bg-black/40 px-4 text-sm font-extrabold text-white hover:bg-black/60"
            >
              <X className="h-5 w-5" aria-hidden="true" />
              <span>{copy.closeCardBtn}</span>
            </button>
          </div>

          <div className="my-auto py-6 text-center">
            <p className="break-words text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">
              {bigCard.mainText}
            </p>
            {bigCard.subText && (
              <p className="mt-4 text-lg font-bold text-white/90 sm:text-2xl">
                {bigCard.subText}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => speakPhrase(bigCard.mainText)}
              className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-[#008080] px-6 text-base font-extrabold text-white hover:bg-teal-600"
            >
              <Volume2 className="h-6 w-6" aria-hidden="true" />
              <span>{copy.speakBtn}</span>
            </button>
            {isSpeaking && (
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setIsSpeaking(false);
                }}
                className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-amber-600 px-6 text-base font-extrabold text-white"
              >
                <VolumeX className="h-6 w-6" aria-hidden="true" />
                <span>{copy.stopBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
