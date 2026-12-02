import { useEffect, useRef, useState } from "react";
import { MessageSquare } from "lucide-react";
import ChatPanel from "../../components/ChatPanel";
import ConversationList from "../../components/ConversationList";
import { findNavItem, canUserAccess } from "../../config/navItems";
import { useSession } from "../../context/session";
import { fetchConversations, sendMessage } from "../../services/mockApi";
import { markThreadRead, sortThreads } from "../../utils/conversationHelpers";

// "Laptop or bigger" screen (same breakpoint as Tailwind's "lg").
// There the list and the chat are shown side by side; on phones and tablets
// only one of them is shown at a time.
function isLaptopOrBigger() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

// Messaging needs a verified account (Terms & Conditions, section 3).
// To let unverified accounts chat too, change this to false.
const MESSAGING_NEEDS_VERIFICATION = true;

export default function Messages() {
  const { user } = useSession();

  // "loaded" remembers which person the list was loaded for, so switching the
  // dev role shows the loading state again.
  const [loaded, setLoaded] = useState({ userId: null, threads: [] });
  const [activeId, setActiveId] = useState(null);

  const headerRef = useRef(null);
  const moveFocusRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    // BACKEND PLACEHOLDER: this loads mock conversations.
    fetchConversations(user.id).then((threads) => {
      if (cancelled) return;

      // On laptops the first conversation opens by itself.
      const first = sortThreads(threads)[0];
      const openFirst = Boolean(first) && isLaptopOrBigger();

      setLoaded({
        userId: user.id,
        threads: openFirst
          ? markThreadRead(threads, first.id, user.id)
          : threads,
      });
      setActiveId(openFirst ? first.id : null);
    });

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  // After picking a conversation (or going back), move keyboard focus so
  // screen reader and keyboard users land in the right place.
  useEffect(() => {
    if (moveFocusRef.current && activeId !== null) {
      headerRef.current?.focus();
    }
    moveFocusRef.current = false;
  }, [activeId]);

  const isLoading = loaded.userId !== user.id;
  const threads = isLoading ? [] : sortThreads(loaded.threads);
  const activeThread = threads.find((thread) => thread.id === activeId) ?? null;

  const canMessage = !MESSAGING_NEEDS_VERIFICATION || user.isVerified !== false;
  const canOpenBeestieFinder = canUserAccess(user, findNavItem("beesties"));

  function handleSelect(threadId) {
    moveFocusRef.current = true;
    setLoaded((previous) => ({
      ...previous,
      threads: markThreadRead(previous.threads, threadId, user.id),
    }));
    setActiveId(threadId);
  }

  function handleSend(text) {
    const message = {
      id: `local-${Date.now()}`,
      senderId: user.id,
      text,
      sentAt: new Date().toISOString(),
      isRead: true,
    };

    setLoaded((previous) => ({
      ...previous,
      threads: previous.threads.map((thread) =>
        thread.id === activeId
          ? { ...thread, messages: [...thread.messages, message] }
          : thread,
      ),
    }));

    // BACKEND PLACEHOLDER: the message is only added on this screen.
    // When a real request exists, show a "failed to send" state if it errors.
    sendMessage({ threadId: activeId, text });
  }

  return (
    <>
      <h1 className="sr-only">Messages</h1>

      <div className="grid h-[calc(100svh-8rem)] min-h-128 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] shadow-[0_8px_24px_rgba(66,55,56,0.08)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section
          aria-label="Conversation list"
          className={`min-h-0 flex-col border-[#D3AF85]/40 lg:flex lg:border-r ${
            activeThread ? "hidden" : "flex"
          }`}
        >
          <ConversationList
            threads={threads}
            isLoading={isLoading}
            activeId={activeId}
            viewerId={user.id}
            onSelect={handleSelect}
          />
        </section>

        <section
          aria-label="Chat"
          className={`min-h-0 min-w-0 flex-col bg-[#FFF9E8]/60 lg:flex ${
            activeThread ? "flex" : "hidden"
          }`}
        >
          {activeThread ? (
            <ChatPanel
              key={activeThread.id}
              thread={activeThread}
              viewer={user}
              canMessage={canMessage}
              canOpenBeestieFinder={canOpenBeestieFinder}
              onSend={handleSend}
              onBack={() => {
                moveFocusRef.current = false;
                setActiveId(null);
              }}
              headerRef={headerRef}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F4B315]/20 text-[#8E5915]">
                <MessageSquare size={24} aria-hidden="true" />
              </span>
              <p className="font-manrope text-sm text-[#5A5248]">
                {isLoading
                  ? "Loading your conversations..."
                  : "Select a conversation to start chatting."}
              </p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
