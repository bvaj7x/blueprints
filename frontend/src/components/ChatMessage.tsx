'use client';

import { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ChatMessageProps {
  query: string;
  prompt: string;
  isLatest: boolean;
}

function getTypingDelay(char: string, index: number, totalLength: number): number {
  const progressRatio = index / totalLength;
  if (['.', '!', '?', '\n'].includes(char)) return 35;
  if ([',', ';', ':', ')', '}', ']'].includes(char)) return 25;
  if ([' ', '  '].includes(char)) return 10;
  const speedCurve = 1 - 0.3 * Math.sin(progressRatio * Math.PI);
  return Math.round(8 * speedCurve + Math.random() * 5);
}

const PREVIEW_CHARS = 300;

function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 10) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin === 1) return '1 min ago';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour === 1) return '1 hour ago';
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const ChatMessage = memo(function ChatMessage({ query, prompt, isLatest }: ChatMessageProps) {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isLatest) {
      setDisplayedText(prompt);
      setIsTyping(false);
      return;
    }
    setIsTyping(true);
    setDisplayedText('');
    let index = 0;
    const text = showFull ? prompt : prompt.slice(0, PREVIEW_CHARS);
    const visibleLength = text.length;
    function typeNext() {
      if (index >= visibleLength) { setIsTyping(false); return; }
      index++;
      setDisplayedText(text.slice(0, index));
      const char = text[index - 1] || '';
      const delay = getTypingDelay(char, index, visibleLength);
      intervalRef.current = setTimeout(typeNext, delay);
    }
    const initDelay = setTimeout(typeNext, 400);
    return () => {
      clearTimeout(initDelay);
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [prompt, isLatest, showFull]);

  useEffect(() => {
    if (containerRef.current && isTyping) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [displayedText, isTyping]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = prompt;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [prompt]);

  const isTruncated = useMemo(() => !isLatest && !showFull && prompt.length > PREVIEW_CHARS, [isLatest, showFull, prompt.length]);
  const displayText = useMemo(() => isLatest ? displayedText : (showFull ? prompt : prompt.slice(0, PREVIEW_CHARS)), [isLatest, displayedText, showFull, prompt]);
  const charsLabel = useMemo(() => `${prompt.length} chars`, [prompt.length]);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: 24, width: '100%' }}
    >
      {/* User query */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10, width: '100%' }}>
        <div style={{ maxWidth: '70%' }}>
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.05)',
              background: 'rgba(255,255,255,0.025)',
              fontSize: 13,
              color: '#d4d4d4',
              lineHeight: 1.5,
              wordBreak: 'break-word',
            }}
          >
            {query}
          </div>
        </div>
      </div>

      {/* AI response */}
      <div style={{ width: '100%' }}>
        <div
          style={{
            borderRadius: 12,
            border: '1px solid rgba(255,255,255,0.04)',
            background: 'rgba(255,255,255,0.015)',
            overflow: 'hidden',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#888' }}>Generated</div>
              <span style={{ fontSize: 10, color: '#333', fontFamily: 'var(--font-mono)' }}>· {charsLabel}</span>
            </div>
            <button
              onClick={handleCopy}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                border: 'none',
                background: 'transparent',
                color: copied ? '#34d399' : '#555',
                fontSize: 11,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#aaa'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = copied ? '#34d399' : '#555'; e.currentTarget.style.background = 'transparent'; }}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Content */}
          <div style={{ padding: '14px 16px', width: '100%', overflow: 'hidden' }}>
            <pre
              style={{
                fontSize: 12,
                lineHeight: 1.7,
                color: '#ccc',
                fontFamily: 'var(--font-mono)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                overflowWrap: 'anywhere',
                maxWidth: '100%',
                margin: 0,
              }}
            >
              {displayText}
              {isTyping && <span className="typing-cursor" />}
            </pre>

            {/* Truncation */}
            {isTruncated && !showFull && (
              <button
                onClick={() => setShowFull(true)}
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  color: '#666',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 500,
                  padding: 0,
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#aaa'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#666'; }}
              >
                Show full prompt →
              </button>
            )}
            {showFull && prompt.length > PREVIEW_CHARS && (
              <button
                onClick={() => setShowFull(false)}
                style={{
                  marginTop: 8,
                  fontSize: 12,
                  color: '#444',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'color 0.2s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#888'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#444'; }}
              >
                Show less
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});

export default ChatMessage;