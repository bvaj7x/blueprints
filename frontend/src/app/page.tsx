'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PromptInput from '@/components/PromptInput';
import ChatMessage from '@/components/ChatMessage';
import { generatePrompt } from '@/lib/api';

interface Message { id: string; query: string; prompt: string; timestamp: string; }

const suggestions = [
  {
    title: 'Content Writer',
    desc: 'Blog posts, SEO copy, articles',
    icon: '✦',
    color: '#d4d4d4',
  },
  {
    title: 'Code Assistant',
    desc: 'Functions, architecture, debugging',
    icon: '⟨/⟩',
    color: '#a3a3a3',
  },
  {
    title: 'Data Analyst',
    desc: 'Research, insights, summaries',
    icon: '◈',
    color: '#737373',
  },
  {
    title: 'Creative',
    desc: 'Brainstorming, naming, concepts',
    icon: '○',
    color: '#d4d4d4',
  },
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    const c = messagesContainerRef.current; if (!c) return;
    let ticking = false;
    const handler = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const { scrollTop, scrollHeight, clientHeight } = c;
          setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 300);
          ticking = false;
        });
        ticking = true;
      }
    };
    c.addEventListener('scroll', handler, { passive: true });
    return () => c.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleGenerate = async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await generatePrompt(query);
      if (result.success && result.prompt) {
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          query: result.query || query,
          prompt: result.prompt || '',
          timestamp: result.timestamp || new Date().toISOString(),
        }]);
      } else {
        setError(result.error || 'Failed to generate prompt.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const clearMessages = () => { setMessages([]); setError(null); };
  const handleSuggestionClick = useCallback((desc: string) => { handleGenerate(desc); }, []);
  const messageCount = messages.length;

  return (
    <div className="relative w-full min-h-dvh flex flex-col" style={{ background: '#0a0a0a' }}>
      {/* ─── Header ─── */}
      <header
        style={{
          flexShrink: 0,
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          background: 'rgba(10,10,10,0.8)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
        }}
      >
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <a href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
                {/* Logo */}
                <div
                  className="flex items-center justify-center"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: 'linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 2V14M2 8H14" stroke="#e5e5e5" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#e5e5e5', letterSpacing: '-0.01em' }}>
                  Blueprint
                </span>
              </a>

              <span
                style={{
                  fontSize: 10,
                  fontWeight: 500,
                  color: '#555',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: 100,
                  padding: '3px 10px',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                Prompt Generator
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* New chat */}
              {messageCount > 0 && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={clearMessages}
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: '#666',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: 8,
                    padding: '5px 12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ccc';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#666';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }}
                >
                  New chat
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ─── Main content ─── */}
      <main ref={messagesContainerRef} style={{ flex: '1 1 0', display: 'flex', flexDirection: 'column', overflowY: 'auto', scrollBehavior: 'smooth', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', maxWidth: 960, margin: '0 auto', padding: '48px 24px', flex: '1 1 0', display: 'flex', flexDirection: 'column' }}>
          <AnimatePresence mode="wait">
            {messages.length === 0 ? (
              /* ─── Empty State ─── */
              <motion.section
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                style={{ flex: '1 1 0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', minHeight: '60vh' }}
              >
                {/* Hero */}
                <div style={{ marginBottom: 48 }}>
                  <h1
                    style={{
                      fontSize: 'clamp(28px, 4vw, 42px)',
                      fontWeight: 600,
                      color: '#e5e5e5',
                      letterSpacing: '-0.03em',
                      lineHeight: 1.15,
                      marginBottom: 12,
                    }}
                  >
                    Generate your perfect prompt
                  </h1>
                  <p
                    style={{
                      fontSize: 15,
                      color: '#666',
                      maxWidth: 440,
                      margin: '0 auto',
                      lineHeight: 1.6,
                    }}
                  >
                    Describe what you need and we'll craft a production-ready system prompt with role definitions, guidelines, and output formats.
                  </p>
                </div>

                {/* Suggestion grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: 10,
                    width: '100%',
                    maxWidth: 480,
                    marginBottom: 40,
                  }}
                >
                  {suggestions.map((item, i) => (
                    <motion.button
                      key={item.title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => handleSuggestionClick(item.desc)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '14px 16px',
                        borderRadius: 12,
                        border: '1px solid rgba(255,255,255,0.04)',
                        background: 'rgba(255,255,255,0.015)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.015)';
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <span
                        style={{
                          fontSize: 18,
                          color: item.color,
                          opacity: 0.6,
                          lineHeight: 1,
                          marginTop: 1,
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {item.icon}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: '#ccc', marginBottom: 2 }}>
                          {item.title}
                        </p>
                        <p style={{ fontSize: 12, color: '#555' }}>
                          {item.desc}
                        </p>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {/* Keyboard hint */}
                <p style={{ fontSize: 12, color: '#3a3a3a' }}>
                  Press <kbd style={{ fontSize: 11, color: '#555', background: '#161616', border: '1px solid #222', borderRadius: 3, padding: '1px 5px' }}>/</kbd> to focus
                </p>
              </motion.section>
            ) : (
              /* ─── Messages ─── */
              <motion.section
                key="messages"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ width: '100%', flex: '1 1 0' }}
              >
                <AnimatePresence initial={false}>
                  {messages.map((msg, i) => (
                    <ChatMessage
                      key={msg.id}
                      query={msg.query}
                      prompt={msg.prompt}
                      isLatest={i === messages.length - 1}
                    />
                  ))}
                </AnimatePresence>

                {/* Loading */}
                <AnimatePresence>
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '12px 16px',
                        marginBottom: 24,
                        borderRadius: 10,
                        border: '1px solid rgba(255,255,255,0.04)',
                        background: 'rgba(255,255,255,0.015)',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 4 }}>
                        <div className="pulse-dot" />
                        <div className="pulse-dot" />
                        <div className="pulse-dot" />
                      </div>
                      <span style={{ fontSize: 12, color: '#666' }}>Generating...</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      style={{ marginBottom: 16 }}
                    >
                      <div
                        style={{
                          padding: '12px 16px',
                          borderRadius: 10,
                          border: '1px solid rgba(248,113,113,0.15)',
                          background: 'rgba(248,113,113,0.04)',
                          fontSize: 13,
                          color: '#f87171',
                        }}
                      >
                        {error}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div ref={messagesEndRef} />
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Scroll button */}
        <AnimatePresence>
          {showScrollBtn && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
              onClick={scrollToBottom}
              style={{
                position: 'fixed',
                bottom: 120,
                right: 32,
                zIndex: 20,
                width: 36,
                height: 36,
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(20,20,20,0.8)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                color: '#666',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#ccc';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#666';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
              aria-label="Scroll to bottom"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2V12M7 12L11 8M7 12L3 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </motion.button>
          )}
        </AnimatePresence>
      </main>

      {/* ─── Input area ─── */}
      <div
        style={{
          flexShrink: 0,
          borderTop: '1px solid rgba(255,255,255,0.04)',
          background: 'rgba(10,10,10,0.8)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '20px 24px' }}>
          <PromptInput ref={inputRef} onGenerate={handleGenerate} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}