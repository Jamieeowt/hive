<?php
/**
 * chatbot_widget.php — Floating Chat Widget for HIVE (Hardened v2)
 * 
 * Include this file at the bottom of any page to add the BuzzBot
 * chatbot widget (floating bubble in the bottom-right corner).
 * 
 * SECURITY MODEL:
 * - Generates a CSRF token stored in $_SESSION and embedded in the widget
 * - Frontend sends ONLY the current message + token (no history)
 * - Conversation history is managed entirely server-side
 * 
 * PREREQUISITE: The parent page must have called session_start() before
 * including this file (all your pages already do this).
 * 
 * Usage: Add this line before </body> in any page:
 *   <?php include 'chatbot_widget.php'; ?>
 */

// Ensure session is started (safe to call even if already started)
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Generate CSRF token if not already set for this session
if (empty($_SESSION['buzzbot_csrf_token'])) {
    $_SESSION['buzzbot_csrf_token'] = bin2hex(random_bytes(32));
}
$buzzbot_csrf_token = $_SESSION['buzzbot_csrf_token'];
?>

<!-- HIVE BuzzBot Chat Widget -->
<div id="buzzbot-widget">
    <!-- Chat Toggle Button -->
    <button id="buzzbot-toggle" title="Chat with BuzzBot">
        <span id="buzzbot-icon">🐝</span>
        <span id="buzzbot-close" style="display:none;">✕</span>
    </button>

    <!-- Chat Window -->
    <div id="buzzbot-window" style="display:none;">
        <div id="buzzbot-header">
            <div>
                <strong>🐝 BuzzBot</strong>
                <span style="font-size:11px; opacity:0.85; margin-left:4px;">HIVE Assistant</span>
            </div>
            <button id="buzzbot-clear" title="Clear chat">🗑️</button>
        </div>

        <div id="buzzbot-messages">
            <div class="buzzbot-msg bot">
                <div class="buzzbot-bubble">
                    Hi there! I'm <strong>BuzzBot</strong> 🐝 — your HIVE assistant!<br><br>
                    I can help you with:
                    <ul style="margin:6px 0 0; padding-left:18px;">
                        <li>Room recommendations by budget or area</li>
                        <li>How to browse &amp; filter listings</li>
                        <li>Account registration &amp; verification</li>
                        <li>How reviews, reporting &amp; chat work</li>
                    </ul>
                    What can I help you with today?
                </div>
            </div>
        </div>

        <form id="buzzbot-form">
            <input type="text" id="buzzbot-input" placeholder="Ask me about HIVE..." autocomplete="off" maxlength="1000">
            <button type="submit" id="buzzbot-send">➤</button>
        </form>
    </div>
</div>

<style>
    /* ── Widget Container ────────────────────────────── */
    #buzzbot-widget {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99999;
        font-family: 'Segoe UI', Arial, sans-serif;
    }

    /* ── Toggle Button ───────────────────────────────── */
    #buzzbot-toggle {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f59e0b, #d97706);
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 16px rgba(245, 158, 11, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        transition: transform 0.2s, box-shadow 0.2s;
        position: absolute;
        bottom: 0;
        right: 0;
    }
    #buzzbot-toggle:hover {
        transform: scale(1.08);
        box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5);
    }
    #buzzbot-close {
        color: #fff;
        font-size: 20px;
    }

    /* ── Chat Window ─────────────────────────────────── */
    #buzzbot-window {
        position: absolute;
        bottom: 70px;
        right: 0;
        width: 370px;
        max-height: 520px;
        background: #fff;
        border-radius: 14px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.18);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border: 1px solid #e5e7eb;
    }

    /* ── Header ──────────────────────────────────────── */
    #buzzbot-header {
        background: linear-gradient(135deg, #f59e0b, #d97706);
        color: #fff;
        padding: 14px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 15px;
    }
    #buzzbot-clear {
        background: none;
        border: none;
        color: #fff;
        cursor: pointer;
        font-size: 16px;
        opacity: 0.7;
        transition: opacity 0.2s;
    }
    #buzzbot-clear:hover { opacity: 1; }

    /* ── Messages Area ───────────────────────────────── */
    #buzzbot-messages {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        max-height: 360px;
        min-height: 200px;
        background: #faf9f7;
    }

    .buzzbot-msg {
        display: flex;
        margin-bottom: 12px;
    }
    .buzzbot-msg.user {
        justify-content: flex-end;
    }
    .buzzbot-msg.bot {
        justify-content: flex-start;
    }

    .buzzbot-bubble {
        max-width: 82%;
        padding: 10px 14px;
        border-radius: 14px;
        font-size: 13.5px;
        line-height: 1.5;
        word-wrap: break-word;
        overflow-wrap: break-word;
    }
    .buzzbot-msg.user .buzzbot-bubble {
        background: #f59e0b;
        color: #fff;
        border-bottom-right-radius: 4px;
    }
    .buzzbot-msg.bot .buzzbot-bubble {
        background: #fff;
        color: #1f2937;
        border: 1px solid #e5e7eb;
        border-bottom-left-radius: 4px;
    }

    .buzzbot-link {
        color: #d97706;
        font-weight: 600;
        text-decoration: underline;
    }
    .buzzbot-link:hover {
        color: #b45309;
    }

    /* Typing indicator */
    .buzzbot-typing {
        display: flex;
        gap: 4px;
        padding: 10px 18px;
    }
    .buzzbot-typing span {
        width: 7px;
        height: 7px;
        background: #d1d5db;
        border-radius: 50%;
        animation: buzzbotBounce 1.2s infinite;
    }
    .buzzbot-typing span:nth-child(2) { animation-delay: 0.2s; }
    .buzzbot-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes buzzbotBounce {
        0%, 80%, 100% { transform: translateY(0); }
        40% { transform: translateY(-8px); }
    }

    /* Error message style */
    .buzzbot-error {
        color: #991b1b;
        font-size: 12px;
        font-style: italic;
    }

    /* ── Input Form ──────────────────────────────────── */
    #buzzbot-form {
        display: flex;
        border-top: 1px solid #e5e7eb;
        background: #fff;
    }
    #buzzbot-input {
        flex: 1;
        border: none;
        padding: 12px 14px;
        font-size: 14px;
        outline: none;
        font-family: inherit;
        background: transparent;
    }
    #buzzbot-input::placeholder {
        color: #9ca3af;
    }
    #buzzbot-send {
        background: none;
        border: none;
        padding: 12px 16px;
        cursor: pointer;
        font-size: 18px;
        color: #f59e0b;
        transition: color 0.2s;
    }
    #buzzbot-send:hover { color: #d97706; }
    #buzzbot-send:disabled { color: #d1d5db; cursor: not-allowed; }

    /* ── Responsive ──────────────────────────────────── */
    @media (max-width: 480px) {
        #buzzbot-window {
            width: calc(100vw - 32px);
            right: -8px;
            bottom: 66px;
            max-height: 70vh;
        }
    }
</style>

<script>
(function() {
    'use strict';

    var MAX_MESSAGE_LENGTH = 1000;
    var COOLDOWN_MS = 1500;
    var CSRF_TOKEN = <?= json_encode($buzzbot_csrf_token) ?>;

    var isOpen = false;
    var isSending = false;
    var lastSendTime = 0;

    var toggle   = document.getElementById('buzzbot-toggle');
    var icon     = document.getElementById('buzzbot-icon');
    var closeBtn = document.getElementById('buzzbot-close');
    var chatWin  = document.getElementById('buzzbot-window');
    var messages = document.getElementById('buzzbot-messages');
    var form     = document.getElementById('buzzbot-form');
    var input    = document.getElementById('buzzbot-input');
    var sendBtn  = document.getElementById('buzzbot-send');
    var clearBtn = document.getElementById('buzzbot-clear');

    if (!form || !input) return;

    // Toggle Chat Window
    toggle.addEventListener('click', function() {
        isOpen = !isOpen;
        chatWin.style.display = isOpen ? 'flex' : 'none';
        icon.style.display    = isOpen ? 'none' : 'inline';
        closeBtn.style.display = isOpen ? 'inline' : 'none';
        if (isOpen) {
            input.focus();
            scrollToBottom();
        }
    });

    // Clear Chat
    clearBtn.addEventListener('click', async function() {
        try {
            await fetch('chatbot_api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'clear',
                    csrf_token: CSRF_TOKEN
                })
            });
        } catch (e) {}

        while (messages.firstChild) {
            messages.removeChild(messages.firstChild);
        }
        appendMessage('bot', 'Chat cleared! How can I help you with HIVE? 🐝');
    });

    // Send Message (Handles both Enter key and Send button click)
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        e.stopPropagation();

        var text = input.value.trim();
        if (!text || isSending) return false;

        if (text.length > MAX_MESSAGE_LENGTH) {
            appendMessage('bot', 'Your message is too long. Please keep it under ' + MAX_MESSAGE_LENGTH + ' characters.', true);
            return false;
        }

        var now = Date.now();
        if (now - lastSendTime < COOLDOWN_MS) {
            appendMessage('bot', 'Please wait a moment before sending another message.', true);
            return false;
        }
        lastSendTime = now;

        appendMessage('user', text);
        input.value = '';
        isSending = true;
        sendBtn.disabled = true;

        var typingEl = showTyping();

        try {
            var controller = new AbortController();
            var timeoutId = setTimeout(function() { controller.abort(); }, 35000);

            var response = await fetch('chatbot_api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'send',
                    message: text,
                    csrf_token: CSRF_TOKEN
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);

            if (!response.ok) {
                var errData = {};
                try { errData = await response.json(); } catch (errParse) {}
                throw new Error(errData.error || 'Something went wrong. Please try again.');
            }

            var data = await response.json();

            if (data.error) {
                appendMessage('bot', data.error, true);
            } else if (data.reply) {
                appendMessage('bot', data.reply);
            } else {
                appendMessage('bot', 'Received an empty response. Please try again.', true);
            }
        } catch (err) {
            if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
            var errorMsg = 'Failed to reach BuzzBot. Please try again.';
            if (err.name === 'AbortError') {
                errorMsg = 'The request timed out. Please try again.';
            } else if (err.message) {
                errorMsg = err.message;
            }
            appendMessage('bot', errorMsg, true);
        } finally {
            isSending = false;
            sendBtn.disabled = false;
            input.focus();
        }

        return false;
    });

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    function appendMessage(role, text, isError) {
        var msgDiv = document.createElement('div');
        msgDiv.className = 'buzzbot-msg ' + (role === 'user' ? 'user' : 'bot');

        var bubble = document.createElement('div');
        bubble.className = 'buzzbot-bubble' + (isError ? ' buzzbot-error' : '');

        if (role === 'user' || isError) {
            bubble.textContent = text;
        } else {
            bubble.innerHTML = formatBotText(text);
        }

        msgDiv.appendChild(bubble);
        messages.appendChild(msgDiv);
        scrollToBottom();

        while (messages.children.length > 100) {
            messages.removeChild(messages.firstChild);
        }
    }

    function formatBotText(text) {
        var safe = escapeHtml(text);

        // Safe internal Markdown links: [Label](room_details.php?id=123) or [Label](hives_hub.php)
        safe = safe.replace(
            /\[([^\]]+)\]\(((?:room_details\.php\?id=\d+|hives_hub\.php))\)/g,
            '<a href="$2" class="buzzbot-link">$1</a>'
        );

        // Bold: **text**
        safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

        // Italic: *text* (compatible across all browsers without lookbehind)
        safe = safe.replace(/(^|[^\*])\*([^\*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');

        // Bullet points & numbered lists
        safe = safe.replace(/^[\-\*]\s+(.+)$/gm, '<li>$1</li>');
        safe = safe.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');
        safe = safe.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul style="margin:4px 0;padding-left:18px;">$1</ul>');

        // Line breaks
        safe = safe.replace(/\n/g, '<br>');

        return safe;
    }

    function showTyping() {
        var msgDiv = document.createElement('div');
        msgDiv.className = 'buzzbot-msg bot';

        var bubble = document.createElement('div');
        bubble.className = 'buzzbot-bubble';

        var typing = document.createElement('div');
        typing.className = 'buzzbot-typing';
        typing.appendChild(document.createElement('span'));
        typing.appendChild(document.createElement('span'));
        typing.appendChild(document.createElement('span'));

        bubble.appendChild(typing);
        msgDiv.appendChild(bubble);
        messages.appendChild(msgDiv);
        scrollToBottom();
        return msgDiv;
    }

    function scrollToBottom() {
        requestAnimationFrame(function() {
            messages.scrollTop = messages.scrollHeight;
        });
    }
})();
</script>
