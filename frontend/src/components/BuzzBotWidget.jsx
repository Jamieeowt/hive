import { useEffect, useRef, useState } from "react";
import { Send, Trash2, X } from "lucide-react";
import hiveMascot from "../assets/hive-mascot.PNG";
import { clearBuzzBotChat, sendBuzzBotMessage } from "../services/mockApi";
import { playButtonSound } from "../utils/buttonSound";

// ----- Icon crop -----
const ICON_ZOOM = 2.2;
const ICON_FOCUS_X = 50;
const ICON_FOCUS_Y = 10;

const MAX_LENGTH = 1000;
const CLEARED_TEXT = "Chat cleared! How can I help you with HIVE? 🐝";

const WELCOME_MESSAGE = { id: "welcome", role: "bot", kind: "welcome" };

function BuzzBotIcon({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 overflow-hidden rounded-full ${className}`}
    >
      <img
        src={hiveMascot}
        alt=""
        className="h-full w-full object-cover"
        style={{
          objectPosition: `${ICON_FOCUS_X}% ${ICON_FOCUS_Y}%`,
          transform: `scale(${ICON_ZOOM})`,
          transformOrigin: `${ICON_FOCUS_X}% ${ICON_FOCUS_Y}%`,
        }}
      />
    </span>
  );
}

function WelcomeContent() {
  return (
    <>
      <p>
        Hi there! I&apos;m <strong>BuzzBot</strong> 🐝 — your HIVE assistant!
      </p>
      <p className="mt-2">I can help you with:</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        <li>Room recommendations by budget or area</li>
        <li>How to browse &amp; filter listings</li>
        <li>Account registration &amp; verification</li>
        <li>How reviews, reporting &amp; chat work</li>
      </ul>
      <p className="mt-2">What can I help you with today?</p>
    </>
  );
}

function Bubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] wrap-break-word rounded-2xl px-3.5 py-2.5 font-manrope text-sm leading-6 ${
          isUser
            ? "rounded-br-md border border-[#E59312]/40 bg-[#F4B315]/30 text-[#1A141A]"
            : "rounded-bl-md border border-[#D3AF85]/40 bg-white text-[#1A141A]"
        } ${message.isError ? "italic text-red-700" : ""}`}
      >
        {message.kind === "welcome" ? (
          <WelcomeContent />
        ) : (
          <span className="whitespace-pre-wrap">{message.text}</span>
        )}
      </div>
    </div>
  );
}

export default function BuzzBotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const nextId = useRef(0);
  const chatVersion = useRef(0);

  // Hide the greeting after five seconds.
  useEffect(() => {
    const greetingTimer = setTimeout(() => {
      setShowGreeting(false);
    }, 10000);

    return () => clearTimeout(greetingTimer);
  }, []);

  function makeMessage(role, messageText, extra = {}) {
    nextId.current += 1;
    return {
      id: `buzz-${nextId.current}`,
      role,
      text: messageText,
      ...extra,
    };
  }

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, isSending, isOpen]);

  function handleToggle() {
    playButtonSound();
    setShowGreeting(false);
    setIsOpen((open) => !open);
  }

  function handleClear() {
    chatVersion.current += 1;
    setIsSending(false);
    setMessages([makeMessage("bot", CLEARED_TEXT)]);
    clearBuzzBotChat();
    inputRef.current?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const version = chatVersion.current;

    setMessages((previous) => [...previous, makeMessage("user", trimmed)]);
    setText("");
    setIsSending(true);

    try {
      const { reply } = await sendBuzzBotMessage({ message: trimmed });

      if (version !== chatVersion.current) return;

      setMessages((previous) => [...previous, makeMessage("bot", reply)]);
    } catch {
      if (version !== chatVersion.current) return;

      setMessages((previous) => [
        ...previous,
        makeMessage("bot", "Failed to reach BuzzBot. Please try again.", {
          isError: true,
        }),
      ]);
    } finally {
      if (version === chatVersion.current) {
        setIsSending(false);
        inputRef.current?.focus();
      }
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          id="buzzbot-window"
          aria-label="BuzzBot chat"
          className="flex h-[min(32rem,calc(100svh-6rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#D3AF85]/50 bg-[#FFFCF5] shadow-[0_12px_32px_rgba(66,55,56,0.22)] sm:w-96"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-2 bg-[#E59312] px-4 py-3 text-[#1A141A]">
            <div className="flex min-w-0 items-center gap-2.5">
              <BuzzBotIcon className="h-9 w-9 border border-[#FFFCF5]/70" />
              <p className="min-w-0 truncate font-barlow text-lg font-extrabold leading-none">
                BuzzBot{" "}
                <span className="font-manrope text-xs font-semibold">
                  HIVE AI Assistant
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear chat"
              title="Clear chat"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[#1A141A]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A141A]"
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </header>

          {/* Messages */}
          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="BuzzBot conversation"
            tabIndex={0}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#FFF9E8]/60 p-3 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8E5915]"
          >
            {messages.map((message) => (
              <Bubble key={message.id} message={message} />
            ))}

            {isSending && (
              <div role="status" className="flex justify-start">
                <span className="sr-only">BuzzBot is typing</span>
                <div
                  aria-hidden="true"
                  className="flex gap-1 rounded-2xl rounded-bl-md border border-[#D3AF85]/40 bg-white px-4 py-3"
                >
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-2 w-2 rounded-full bg-[#D3AF85] motion-safe:animate-bounce"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Preview notice */}
          <p className="border-t border-[#D3AF85]/40 bg-[#FFF9E8] px-3 py-1.5 text-center font-manrope text-[11px] leading-4 text-[#8E5915]">
            Preview mode: replies are placeholders until BuzzBot is connected.
          </p>

          {/* Text box */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#D3AF85]/40 p-3"
          >
            <label htmlFor="buzzbot-input" className="sr-only">
              Ask BuzzBot about HIVE
            </label>

            <input
              id="buzzbot-input"
              ref={inputRef}
              type="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              placeholder="Ask me about HIVE..."
              className="h-11 min-w-0 flex-1 rounded-xl border border-[#D3AF85]/50 bg-white px-3.5 font-manrope text-sm text-[#1A141A] outline-none transition-colors placeholder:text-[#B5A69A] focus:border-[#F4B315]"
            />

            <button
              type="submit"
              disabled={!text.trim() || isSending}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E59312] text-[#1A141A] transition-colors hover:bg-[#F4B315] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Greeting bubble */}
      {!isOpen && showGreeting && (
        <button
          type="button"
          onClick={handleToggle}
          className="relative mr-1 max-w-57.5 rounded-2xl border border-[#D3AF85]/50 bg-[#FFFCF5] px-4 py-3 text-left font-manrope text-sm font-semibold text-[#1A141A] shadow-[0_4px_16px_rgba(66,55,56,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(66,55,56,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] focus-visible:ring-offset-2"
          aria-label="Open BuzzBot: Hi! Do you need assistance?"
        >
          Hi! Click me anytime for assistance. I'll{" "}
          <span className="text-[#E59312]">bee</span> here! 🐝
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-b border-r border-[#D3AF85]/50 bg-[#FFFCF5]"
          />
        </button>
      )}

      {/* floating buzzbot launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls="buzzbot-window"
        className="flex h-12 items-center gap-2.5 rounded-xl border border-[#B8750D] bg-linear-to-b from-[#FFF0A6] via-[#F4B315] to-[#E59312] py-1 pl-2 pr-4 font-manrope text-sm font-bold text-[#1A141A] transition-[filter] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E5915] focus-visible:ring-offset-2 motion-reduce:transition-none"
      >
        {isOpen ? (
          <>
            <X size={22} className="ml-1" aria-hidden="true" />
            Close chat
          </>
        ) : (
          <>
            <BuzzBotIcon className="h-9 w-9 border border-[#8E5915]/30" />
            Ask BuzzBot AI
          </>
        )}
      </button>
    </div>
  );
}
