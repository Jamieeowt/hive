import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessagesContext } from "./messages";
import { useSession } from "./session";
import {
  fetchConversations,
  markConversationRead,
  sendMessage as sendMessageApi,
} from "../services/api";
import {
  countTotalUnread,
  markThreadRead,
} from "../utils/conversationHelpers";

export default function MessagesProvider({ children }) {
  const { user } = useSession();
  const userId = user?.id ?? null;
  const location = useLocation();
  const [loaded, setLoaded] = useState({ userId: null, threads: [] });

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    function refresh() {
      fetchConversations()
        .then((threads) => {
          if (cancelled) return;
          setLoaded({ userId, threads });
        })
        .catch(() => {});
    }

    refresh();

    const intervalId = window.setInterval(refresh, 8000);
    window.addEventListener("focus", refresh);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refresh);
    };
  }, [userId, location.pathname]);

  const isLoading = Boolean(userId) && loaded.userId !== userId;
  const threads = !userId || isLoading ? [] : loaded.threads;
  const unreadCount =
    !userId || isLoading ? 0 : countTotalUnread(threads, userId);
  const hasUnreadMessages = unreadCount > 0;

  const markAsRead = useCallback(
    (threadId) => {
      if (!userId || String(threadId).startsWith("local-")) return;

      setLoaded((previous) => {
        if (previous.userId !== userId) return previous;
        return {
          ...previous,
          threads: markThreadRead(previous.threads, threadId, userId),
        };
      });

      markConversationRead(threadId).catch(() => {});
    },
    [userId],
  );

  const sendThreadMessage = useCallback(
    async (threadId, text) => {
      if (!userId) return;

      const tempId = `local-${Date.now()}`;
      const optimistic = {
        id: tempId,
        senderId: userId,
        text,
        sentAt: new Date().toISOString(),
        isRead: true,
      };

      setLoaded((previous) => {
        if (previous.userId !== userId) return previous;
        return {
          ...previous,
          threads: previous.threads.map((thread) =>
            thread.id === threadId
              ? { ...thread, messages: [...thread.messages, optimistic] }
              : thread,
          ),
        };
      });

      try {
        const res = await sendMessageApi({ threadId, text });
        if (res.message) {
          setLoaded((previous) => {
            if (previous.userId !== userId) return previous;
            return {
              ...previous,
              threads: previous.threads.map((thread) =>
                thread.id === threadId
                  ? {
                      ...thread,
                      messages: thread.messages.map((m) =>
                        m.id === tempId ? res.message : m,
                      ),
                    }
                  : thread,
              ),
            };
          });
        }
      } catch {
        // Keep optimistic message visible or retry on next poll
      }
    },
    [userId],
  );

  const addLocalThread = useCallback(
    (newThread) => {
      if (!userId) return;

      setLoaded((previous) => {
        if (previous.userId !== userId) return previous;
        const filtered = previous.threads.filter(
          (t) =>
            t.id !== newThread.id &&
            !String(t.id).startsWith("local-beestie-"),
        );
        return {
          ...previous,
          threads: [newThread, ...filtered],
        };
      });
    },
    [userId],
  );

  const value = {
    threads,
    isLoading,
    unreadCount,
    hasUnreadMessages,
    markAsRead,
    sendThreadMessage,
    addLocalThread,
  };

  return (
    <MessagesContext.Provider value={value}>
      {children}
    </MessagesContext.Provider>
  );
}