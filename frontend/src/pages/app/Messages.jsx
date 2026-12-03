import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import ChatPanel from "../../components/ChatPanel";
import ConversationList from "../../components/ConversationList";
import { findNavItem, canUserAccess } from "../../config/navItems";
import { useSession } from "../../context/session";
import { fetchConversations, sendMessage } from "../../services/mockApi";
import { markThreadRead, sortThreads } from "../../utils/conversationHelpers";

// "Laptop or bigger" screen (same breakpoint as Tailwind's "lg").
function isLaptopOrBigger() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

// Messaging needs a verified account.
const MESSAGING_NEEDS_VERIFICATION = true;

export default function Messages() {
  const { user } = useSession();
  const location = useLocation();
  const navigate = useNavigate();

  const processedBeestieRef = useRef(null);

  const [loaded, setLoaded] = useState({ userId: null, threads: [] });
  const [activeId, setActiveId] = useState(null);

  const headerRef = useRef(null);
  const moveFocusRef = useRef(false);

  // Load conversations for the current user.
  useEffect(() => {
    let cancelled = false;

    fetchConversations(user.id).then((threads) => {
      if (cancelled) return;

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

  // Open the selected Beestie conversation.
  useEffect(() => {
    const beestie = location.state?.beestie;

    if (!beestie || loaded.userId !== user.id) return;

    // Avoid processing the same navigation request twice.
    if (processedBeestieRef.current === beestie.userId) return;

    processedBeestieRef.current = beestie.userId;

    // Check whether a Beestie conversation already exists.
    const existingThread = loaded.threads.find(
      (thread) =>
        !thread.listingId && thread.participantIds.includes(beestie.userId),
    );

    if (existingThread) {
      setLoaded((previous) => ({
        ...previous,
        threads: markThreadRead(previous.threads, existingThread.id, user.id),
      }));

      setActiveId(existingThread.id);
    } else {
      // Create a temporary conversation for the UI.
      const newThread = {
        id: `local-beestie-${beestie.userId}`,
        listingId: null,
        participantIds: [user.id, beestie.userId],
        participants: [
          {
            id: user.id,
            name: user.name ?? user.username ?? "You",
            role: user.role,
            isVerified: user.isVerified,
            avatarKey: user.avatarKey ?? null,
          },
          {
            id: beestie.userId,
            name: beestie.displayName,
            role: beestie.role,
            isVerified: beestie.isVerified,
            avatarKey: beestie.avatarKey,
          },
        ],
        createdAt: new Date().toISOString(),
        messages: [],
      };

      setLoaded((previous) => ({
        ...previous,
        threads: [newThread, ...previous.threads],
      }));

      setActiveId(newThread.id);
    }

    // Clear navigation state after handling the selected Beestie.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    location.state,
    location.pathname,
    navigate,
    loaded.userId,
    loaded.threads,
    user.id,
  ]);

  // Move keyboard focus when a conversation is selected.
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

    // BACKEND PLACEHOLDER: connect this to the real messaging API.
    sendMessage({ threadId: activeId, text });
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-4 pb-20 sm:px-6 lg:h-full lg:min-h-0 lg:overflow-hidden lg:px-8 lg:pt-4 lg:pb-20">
      <h1 className="sr-only">Messages</h1>

      <div className="grid h-[calc(100svh-8rem)] min-h-128 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-[#D3AF85]/40 bg-[#FFFCF5] shadow-[0_8px_24px_rgba(66,55,56,0.08)] lg:h-full lg:min-h-0 lg:flex-1 lg:grid-cols-[20rem_minmax(0,1fr)]">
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
    </div>
  );
}
