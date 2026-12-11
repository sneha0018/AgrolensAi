import React from 'react';
import { isGeminiConfigured } from '../services/geminiService';

export const GeminiStatus: React.FC<{ compact?: boolean }> = ({ compact }) => {
  if (isGeminiConfigured()) return null;
  return (
    <div style={{
      background: '#fef2f2',
      border: '1px solid #fecaca',
      color: '#991b1b',
      borderRadius: '0.75rem',
      padding: compact ? '0.5rem 0.75rem' : '0.75rem 1rem',
      marginBottom: '1rem',
      fontSize: '0.8125rem',
      lineHeight: 1.5,
    }}>
      Gemini API key is missing. Add <strong>GEMINI_API_KEY</strong> to <code>.env</code> and restart <code>npm run dev</code>.
    </div>
  );
};
