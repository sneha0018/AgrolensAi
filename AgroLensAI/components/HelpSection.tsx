import React, { useState } from 'react';
import { HelpCircle, Send, Loader2, ExternalLink, BookOpen } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { AppView } from '../types';
import { GeminiStatus } from './GeminiStatus';
import { askSemanticFaq } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface Props { onNavigate: (view: AppView) => void; }

const HelpSection: React.FC<Props> = ({ onNavigate }) => {
    const { language } = useLanguage();
    const [question, setQuestion] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [answer, setAnswer] = useState<any>(null);

    const handleAsk = async (preset?: string) => {
        const q = (preset ?? question).trim();
        if (!q) return;
        setQuestion(q);
        setIsLoading(true); setAnswer(null);
        try {
            const data = await askSemanticFaq(q, 'AgroLens AI Platform & Precision Agronomy', language);
            setAnswer(data);
        } catch (err: any) {
            setAnswer({ answer: err?.message || 'Sorry, I could not process your question. Please try again.', relatedTopics: [] });
        } finally {
            setIsLoading(false);
        }
    };

    const suggestedQuestions = [
        'How to identify late blight in tomatoes?',
        'Best fertilizer for wheat in alluvial soil?',
        'How does AgroLens disease scanner work?',
        'What is the PM-KISAN scheme eligibility?',
        'Current MSP for rice in 2026?',
    ];

    return (
        <div>
            <PageHeader icon={HelpCircle} title="Help & AI Assistant" subtitle="Ask farming questions — Gemini answers in your language" gradient="linear-gradient(145deg, #8b5cf6, #6d28d9)" />
            <GeminiStatus />

            {/* Question Input */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <input type="text" value={question} onChange={e => setQuestion(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAsk()}
                    placeholder="Ask anything about farming, crops, diseases, schemes..."
                    style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }} />
                <button onClick={() => handleAsk()} disabled={isLoading || !question.trim()} style={{
                    background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white', border: 'none',
                    borderRadius: '0.75rem', padding: '0 1.25rem', cursor: 'pointer', display: 'flex', alignItems: 'center'
                }}>
                    {isLoading ? <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> : <Send style={{ width: 18, height: 18 }} />}
                </button>
            </div>

            {/* Suggested Questions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1.5rem' }}>
                {suggestedQuestions.map((q, i) => (
                    <button key={i} onClick={() => { handleAsk(q); }} style={{
                        background: '#f1f5f9', border: 'none', borderRadius: '1rem', padding: '0.375rem 0.75rem',
                        fontSize: '0.6875rem', color: '#475569', cursor: 'pointer', fontWeight: 500
                    }}>{q}</button>
                ))}
            </div>

            {/* Answer */}
            {answer && (
                <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        <BookOpen style={{ width: 16, height: 16, color: '#8b5cf6' }} />
                        <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#334155' }}>AI Answer</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: '#334155', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{answer.answer}</p>
                    {answer.relatedTopics?.length > 0 && (
                        <div style={{ marginTop: '1rem' }}>
                            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '0.375rem' }}>RELATED TOPICS</span>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                                {answer.relatedTopics.map((t: string, i: number) => (
                                    <button key={i} onClick={() => handleAsk(t)} style={{
                                        background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '0.5rem',
                                        padding: '0.25rem 0.625rem', fontSize: '0.6875rem', color: '#6d28d9', cursor: 'pointer', fontWeight: 600
                                    }}>{t}</button>
                                ))}
                            </div>
                        </div>
                    )}
                    {answer.groundingSources?.length > 0 && (
                        <div style={{ marginTop: '1rem' }}>
                            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>SOURCES</span>
                            {answer.groundingSources.map((s: any, i: number) => (
                                <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer"
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.6875rem', color: '#3b82f6', textDecoration: 'none', padding: '0.125rem 0' }}>
                                    <ExternalLink style={{ width: 10, height: 10 }} /> {s.title}
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HelpSection;
