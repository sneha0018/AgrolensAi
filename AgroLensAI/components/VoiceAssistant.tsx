import React, { useState, useCallback } from 'react';
import { Mic, X, Loader2, Volume2, Send } from 'lucide-react';
import { askSemanticFaq } from '../services/geminiService';
import { speechEngine } from '../services/speechService';
import { useLanguage } from '../contexts/LanguageContext';

interface Props { onClose: () => void; }

const VoiceAssistant: React.FC<Props> = ({ onClose }) => {
    const { language } = useLanguage();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [textInput, setTextInput] = useState('');
    const [response, setResponse] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const processQuery = useCallback(async (query: string) => {
        if (!query.trim()) return;
        setIsProcessing(true); setResponse('');
        try {
            const result = await askSemanticFaq(query, 'Indian agriculture, crop management, farming advice', language);
            setResponse(result.answer);
            // Auto-read the response
            speechEngine.speak(result.answer, {
                language,
                onStart: () => setIsSpeaking(true),
                onEnd: () => setIsSpeaking(false),
            });
        } catch (err: any) {
            setResponse(err?.message || 'Sorry, I could not process your question. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    }, [language]);

    const handleListen = () => {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        if (!SpeechRecognition) {
            setResponse('Speech recognition is not supported in your browser. Please type your question.');
            return;
        }
        setIsListening(true); setTranscript(''); setResponse('');
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        const langMap: Record<string, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', te: 'te-IN', kn: 'kn-IN' };
        recognition.lang = langMap[language] || 'en-IN';

        let finalTranscript = '';
        recognition.onresult = (event: any) => {
            finalTranscript = Array.from(event.results).map((r: any) => r[0].transcript).join(' ');
            setTranscript(finalTranscript);
        };
        recognition.onend = () => {
            setIsListening(false);
            if (finalTranscript.trim()) processQuery(finalTranscript);
        };
        recognition.onerror = () => {
            setIsListening(false);
            setResponse('Could not recognize speech. Please try again or type your question.');
        };
        recognition.start();
    };

    const handleTextSubmit = () => {
        if (textInput.trim()) {
            setTranscript(textInput);
            processQuery(textInput);
            setTextInput('');
        }
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center'
        }}>
            <button onClick={() => { speechEngine.stop(); onClose(); }} style={{
                position: 'absolute', top: '1.5rem', right: '1.5rem',
                background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%',
                padding: '0.75rem', cursor: 'pointer'
            }}>
                <X style={{ width: 24, height: 24, color: 'white' }} />
            </button>

            <div style={{ textAlign: 'center', maxWidth: '450px', width: '90%', padding: '1rem' }}>
                <h2 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>AgroLens Voice</h2>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8125rem', marginBottom: '2rem' }}>Ask anything about farming — AI answers with real data</p>

                {/* Mic Button */}
                <button onClick={handleListen} disabled={isListening || isProcessing} style={{
                    width: 100, height: 100, borderRadius: '50%',
                    background: isListening ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #22c55e, #16a34a)',
                    border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1.5rem',
                    boxShadow: isListening ? '0 0 40px rgba(239,68,68,0.4)' : '0 0 40px rgba(34,197,94,0.3)',
                }}>
                    {isProcessing ? <Loader2 style={{ width: 40, height: 40, color: 'white', animation: 'spin 1s linear infinite' }} /> : <Mic style={{ width: 40, height: 40, color: 'white' }} />}
                </button>

                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginBottom: '1.5rem' }}>
                    {isListening ? '🔴 Listening...' : isProcessing ? '⏳ Processing with Gemini AI...' : isSpeaking ? '🔊 Speaking...' : 'Tap mic or type below'}
                </p>

                {/* Text input fallback */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <input type="text" value={textInput} onChange={e => setTextInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleTextSubmit()}
                        placeholder="Or type your question..."
                        style={{ flex: 1, padding: '0.75rem', borderRadius: '0.75rem', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', fontSize: '0.875rem' }}
                    />
                    <button onClick={handleTextSubmit} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '0.75rem', padding: '0 1rem', cursor: 'pointer' }}>
                        <Send style={{ width: 18, height: 18, color: 'white' }} />
                    </button>
                </div>

                {transcript && (
                    <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '0.75rem', padding: '0.75rem', marginBottom: '0.75rem', textAlign: 'left' }}>
                        <div style={{ fontSize: '0.5625rem', color: 'rgba(255,255,255,0.4)', fontWeight: 700, marginBottom: '0.125rem' }}>YOU SAID</div>
                        <p style={{ color: 'white', fontSize: '0.875rem' }}>{transcript}</p>
                    </div>
                )}

                {response && (
                    <div style={{ background: 'rgba(34,197,94,0.15)', borderRadius: '0.75rem', padding: '0.75rem', textAlign: 'left', border: '1px solid rgba(34,197,94,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                            <div style={{ fontSize: '0.5625rem', color: '#86efac', fontWeight: 700 }}>AGROLENS AI</div>
                            <button onClick={() => speechEngine.speak(response, { language })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                <Volume2 style={{ width: 14, height: 14, color: '#86efac' }} />
                            </button>
                        </div>
                        <p style={{ color: 'white', fontSize: '0.8125rem', lineHeight: 1.6 }}>{response}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VoiceAssistant;
