'use client';

import { useState, FormEvent, forwardRef, useCallback, useEffect, useRef } from 'react';

interface PromptInputProps {
  onGenerate: (query: string) => void;
  isLoading: boolean;
}

const MAX_CHARS = 2000;

const PLACEHOLDERS = [
  'Describe the AI prompt you need...',
  'e.g. "A blog writer that sounds like Hemingway"',
  'e.g. "A code reviewer for TypeScript projects"',
  'e.g. "A marketing copy generator for SaaS"',
  'e.g. "A data analyst that generates SQL queries"',
];

const PromptInput = forwardRef<HTMLTextAreaElement, PromptInputProps>(
  function PromptInput({ onGenerate, isLoading }, ref) {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [isShaking, setIsShaking] = useState(false);
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const localRef = useRef<HTMLTextAreaElement | null>(null);

    const setCombinedRef = useCallback((element: HTMLTextAreaElement | null) => {
      (localRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = element;
      if (typeof ref === 'function') ref(element);
      else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = element;
    }, [ref]);

    useEffect(() => {
      if (isFocused || query.length > 0) return;
      const interval = setInterval(() => {
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
      }, 4000);
      return () => clearInterval(interval);
    }, [isFocused, query.length]);

    const charCount = query.trim().length;
    const isNearLimit = charCount > MAX_CHARS * 0.85;
    const isAtLimit = charCount >= MAX_CHARS;

    const handleSubmit = useCallback((e: FormEvent) => {
      e.preventDefault();
      const trimmed = query.trim();
      if (isLoading) return;
      if (!trimmed) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 400);
        return;
      }
      onGenerate(trimmed);
      setQuery('');
    }, [query, isLoading, onGenerate]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        e.currentTarget.closest('form')?.requestSubmit();
      }
      if (e.key === 'Escape') {
        e.currentTarget.blur();
      }
    }, []);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      if (value.length <= MAX_CHARS) {
        setQuery(value);
      }
      e.target.style.height = 'auto';
      e.target.style.height = `${Math.min(e.target.scrollHeight, 240)}px`;
    }, []);

    const isDisabled = isLoading || !query.trim();

    const progressPercent = Math.min((charCount / MAX_CHARS) * 100, 100);

    return (
      <form
        onSubmit={handleSubmit}
        className={isShaking ? 'shake' : ''}
        style={{ position: 'relative' }}
      >
        <div
          style={{
            borderRadius: 12,
            border: `1px solid ${isFocused ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)'}`,
            background: isFocused ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.01)',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: isFocused ? '0 0 0 3px rgba(255,255,255,0.03), 0 4px 20px rgba(0,0,0,0.3)' : 'none',
          }}
        >
          <textarea
            ref={setCombinedRef}
            value={query}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder={PLACEHOLDERS[placeholderIndex]}
            style={{
              width: '100%',
              minHeight: 100,
              maxHeight: 240,
              padding: '16px 16px 48px 16px',
              background: 'transparent',
              color: '#ededed',
              border: 'none',
              borderRadius: 12,
              resize: 'none',
              fontSize: 14,
              lineHeight: 1.6,
              outline: 'none',
              fontFamily: 'var(--font-sans)',
              transition: 'none',
            }}
            disabled={isLoading}
            maxLength={MAX_CHARS}
            aria-label="Prompt description"
          />

          {/* Bottom bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 14px',
              borderTop: '1px solid rgba(255,255,255,0.03)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {/* Progress bar */}
              <div style={{ width: 64, height: 2, borderRadius: 2, background: '#1a1a1a', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    borderRadius: 2,
                    background: charCount > 0 ? '#555' : '#222',
                    width: `${progressPercent}%`,
                    transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  color: isAtLimit ? '#f87171' : isNearLimit ? '#fbbf24' : charCount > 0 ? '#555' : '#2a2a2a',
                }}
              >
                {charCount || ''}
              </span>
            </div>

            <span style={{ fontSize: 11, color: '#333', display: 'flex', alignItems: 'center', gap: 2 }}>
              <kbd style={{ fontSize: 10, color: '#444', background: '#141414', border: '1px solid #1e1e1e', borderRadius: 3, padding: '1px 4px' }}>⌘</kbd>
              <span style={{ color: '#333' }}>+</span>
              <kbd style={{ fontSize: 10, color: '#444', background: '#141414', border: '1px solid #1e1e1e', borderRadius: 3, padding: '1px 4px' }}>Enter</kbd>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
          <button
            type="submit"
            disabled={isDisabled}
            className="btn-primary text-xs"
          >
            {isLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="animate-spin">
                  <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" opacity="0.25"/>
                  <path d="M7 1.5C10.0376 1.5 12.5 3.96243 12.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Generating
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                Generate
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
            )}
          </button>

          <span style={{ fontSize: 11, color: '#2a2a2a' }}>
            <kbd style={{ fontSize: 10, color: '#333', background: '#141414', border: '1px solid #1e1e1e', borderRadius: 3, padding: '1px 4px' }}>/</kbd> to focus
          </span>
        </div>
      </form>
    );
  }
);

export default PromptInput;