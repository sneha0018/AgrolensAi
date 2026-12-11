import React, { useState, useEffect } from 'react';
import { Stethoscope, Star, Clock, CheckCircle, Loader2, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { VERIFIED_EXPERTS, SEED_CONSULTATIONS, getConsultationTicketsFromFirestore } from '../services/expertConsultationService';
import { speechEngine } from '../services/speechService';
import { useLanguage } from '../contexts/LanguageContext';
import { ConsultationTicket, VerifiedExpert } from '../types';
import { askSemanticFaq } from '../services/geminiService';
import { GeminiStatus } from './GeminiStatus';

const statusColors: Record<string, string> = {
    'SUBMITTED': '#f59e0b', 'TRIAGED_TO_SPECIALIST': '#3b82f6',
    'UNDER_CLINICAL_REVIEW': '#8b5cf6', 'PRESCRIPTION_ISSUED': '#22c55e', 'RESOLVED': '#14b8a6'
};

const ExpertConsultation: React.FC = () => {
    const { language } = useLanguage();
    const [experts] = useState<VerifiedExpert[]>(VERIFIED_EXPERTS);
    const [tickets, setTickets] = useState<ConsultationTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'experts' | 'cases'>('experts');
    const [q, setQ] = useState('Yellow rust on wheat after monsoon — what should I scout first?');
    const [aiLoading, setAiLoading] = useState(false);
    const [aiAnswer, setAiAnswer] = useState<string | null>(null);
    const [aiError, setAiError] = useState<string | null>(null);

    const askAi = async () => {
        if (!q.trim()) return;
        setAiLoading(true); setAiError(null); setAiAnswer(null);
        try {
            const data = await askSemanticFaq(q, 'First-line ICAR agronomy triage before a human specialist. Not a prescription. Tell farmer when to see KVK.', language);
            setAiAnswer(data.answer);
        } catch (err: any) {
            setAiError(err?.message || 'Gemini consult failed.');
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        getConsultationTicketsFromFirestore().then(data => setTickets(data)).catch(() => setTickets(SEED_CONSULTATIONS)).finally(() => setLoading(false));
    }, []);

    const handleAudioRead = (text: string) => {
        speechEngine.speak(text, { language, rate: 0.9 });
    };

    return (
        <div>
            <PageHeader icon={Stethoscope} title="Expert Consultation" subtitle="Gemini first-line advice plus a directory of specialists — not a live clinic" gradient="linear-gradient(145deg, #f97316, #ea580c)" />
            <GeminiStatus />
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: 8 }}>ASK GEMINI FIRST</div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && askAi()}
                        style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} />
                    <button type="button" onClick={askAi} disabled={aiLoading} style={{ background: '#ea580c', color: 'white', border: 'none', borderRadius: '0.75rem', padding: '0 1rem', fontWeight: 700, cursor: 'pointer' }}>
                        {aiLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : 'Ask'}
                    </button>
                </div>
                {aiError && <p style={{ color: '#991b1b', fontSize: 13, marginTop: 8 }}>{aiError}</p>}
                {aiAnswer && <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6, marginTop: 10, whiteSpace: 'pre-wrap' }}>{aiAnswer}</p>}
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {(['experts', 'cases'] as const).map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)} style={{
                        padding: '0.625rem 1.25rem', borderRadius: '0.75rem', fontWeight: 700, fontSize: '0.8125rem',
                        border: 'none', cursor: 'pointer', transition: 'all 0.2s',
                        background: activeTab === tab ? '#0f172a' : '#f1f5f9',
                        color: activeTab === tab ? 'white' : '#64748b'
                    }}>
                        {tab === 'experts' ? `Verified Experts (${experts.length})` : `Case Studies (${tickets.length})`}
                    </button>
                ))}
            </div>

            {activeTab === 'experts' && (
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {experts.map(e => (
                        <div key={e.id} style={{ background: 'white', borderRadius: '1rem', padding: '1.25rem', border: '1px solid #e2e8f0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <div style={{ width: 48, height: 48, borderRadius: '1rem', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#16a34a', fontSize: '0.875rem' }}>
                                        {e.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9375rem' }}>{e.name}</span>
                                            <CheckCircle style={{ width: 14, height: 14, color: '#3b82f6' }} />
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{e.title}</div>
                                        <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>{e.institution}</div>
                                    </div>
                                </div>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: e.isOnline ? '#22c55e' : '#94a3b8', boxShadow: e.isOnline ? '0 0 8px rgba(34,197,94,0.5)' : 'none' }} />
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>{e.bio}</div>
                            <div style={{ fontSize: '0.6875rem', color: '#94a3b8', marginBottom: '0.75rem' }}>
                                ICAR: {e.icarRegistrationId} • {e.specialization}
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', marginBottom: '0.75rem' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#f59e0b' }}><Star style={{ width: 14, height: 14 }} /> {e.rating}</span>
                                <span style={{ color: '#64748b' }}>{e.solvedCasesCount} cases</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#64748b' }}><Clock style={{ width: 14, height: 14 }} /> ~{e.avgResponseTimeHours}h</span>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                                {e.supportedLanguages.map(l => (
                                    <span key={l} style={{ background: '#f1f5f9', color: '#475569', padding: '0.125rem 0.5rem', borderRadius: '0.375rem', fontSize: '0.625rem', fontWeight: 600 }}>{l}</span>
                                ))}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: e.consultationFeeTier.includes('Free') ? '#16a34a' : '#f59e0b' }}>{e.consultationFeeTier}</span>
                                <button style={{
                                    background: e.isOnline ? 'linear-gradient(135deg, #f97316, #ea580c)' : '#f1f5f9',
                                    color: e.isOnline ? 'white' : '#94a3b8', border: 'none', padding: '0.5rem 1.25rem',
                                    borderRadius: '0.5rem', fontWeight: 700, cursor: e.isOnline ? 'pointer' : 'not-allowed', fontSize: '0.75rem'
                                }}>
                                    {e.isOnline ? 'Consult Now' : 'Offline'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {activeTab === 'cases' && (
                <div>
                    {loading ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', gap: '0.5rem', color: '#64748b' }}>
                            <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} /> Loading from Firestore...
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {tickets.map(ticket => (
                                <div key={ticket.id} style={{ background: 'white', borderRadius: '1rem', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                    <div onClick={() => setExpandedTicket(expandedTicket === ticket.id ? null : ticket.id)}
                                        style={{ padding: '1.25rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                                <span style={{ background: `${statusColors[ticket.status]}15`, color: statusColors[ticket.status], padding: '0.125rem 0.5rem', borderRadius: '0.375rem', fontSize: '0.5625rem', fontWeight: 800 }}>{ticket.status.replace(/_/g, ' ')}</span>
                                                <span style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>#{ticket.id}</span>
                                            </div>
                                            <h4 style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.875rem', lineHeight: 1.3 }}>{ticket.title}</h4>
                                            <div style={{ fontSize: '0.6875rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                                                {ticket.farmerName} • {ticket.crop} ({ticket.variety}) • {ticket.district}
                                            </div>
                                            <div style={{ fontSize: '0.6875rem', color: '#ef4444', fontWeight: 700, marginTop: '0.25rem' }}>
                                                Financial Risk: ₹{ticket.estimatedFinancialRisk?.toLocaleString('en-IN')} • {ticket.acreageAffected} acres affected
                                            </div>
                                        </div>
                                        {expandedTicket === ticket.id ? <ChevronUp style={{ width: 18, height: 18, color: '#94a3b8' }} /> : <ChevronDown style={{ width: 18, height: 18, color: '#94a3b8' }} />}
                                    </div>
                                    {expandedTicket === ticket.id && (
                                        <div style={{ borderTop: '1px solid #e2e8f0', padding: '1.25rem', background: '#f8fafc' }}>
                                            <div style={{ fontSize: '0.8125rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.6 }}>{ticket.symptomsDescription}</div>
                                            {ticket.prescription && (
                                                <div style={{ background: 'white', borderRadius: '0.75rem', padding: '1rem', border: '1px solid #dcfce7', marginBottom: '1rem' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                                        <h5 style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.8125rem' }}>Clinical Prescription</h5>
                                                        {ticket.prescription.audioSummaryText && (
                                                            <button onClick={() => handleAudioRead(ticket.prescription!.audioSummaryText)} style={{
                                                                background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.5rem',
                                                                padding: '0.25rem 0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem',
                                                                fontSize: '0.6875rem', fontWeight: 700, color: '#16a34a'
                                                            }}>
                                                                <Volume2 style={{ width: 12, height: 12 }} /> Listen
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p style={{ fontSize: '0.75rem', color: '#334155', fontWeight: 600, marginBottom: '0.25rem' }}>
                                                        By: {ticket.prescription.expertName} ({ticket.prescription.institution})
                                                    </p>
                                                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.5rem' }}>
                                                        Diagnosis: {ticket.prescription.differentialDiagnosis}
                                                    </p>
                                                    {ticket.prescription.chemicalTreatments?.map((ct, i) => (
                                                        <div key={i} style={{ background: '#f0fdf4', borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '0.5rem', fontSize: '0.75rem' }}>
                                                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{ct.tradeNameOrGeneric}</div>
                                                            <div style={{ color: '#64748b' }}>Dosage: {ct.dosagePerLiter} | Method: {ct.applicationMethod}</div>
                                                            <div style={{ color: '#64748b' }}>Timing: {ct.optimalSprayTiming} | PHI: {ct.safeWithholdingPeriodDays} days</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {ticket.threadMessages?.length > 0 && (
                                                <div>
                                                    <h5 style={{ fontWeight: 700, color: '#334155', fontSize: '0.8125rem', marginBottom: '0.5rem' }}>Conversation Thread</h5>
                                                    {ticket.threadMessages.map(msg => (
                                                        <div key={msg.id} style={{
                                                            background: msg.senderType === 'FARMER' ? '#fffbeb' : msg.senderType === 'EXPERT' ? '#f0fdf4' : '#f1f5f9',
                                                            borderRadius: '0.5rem', padding: '0.75rem', marginBottom: '0.375rem'
                                                        }}>
                                                            <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: msg.senderType === 'EXPERT' ? '#16a34a' : '#92400e' }}>
                                                                {msg.senderName} {msg.senderBadge ? `(${msg.senderBadge})` : ''}
                                                            </div>
                                                            <div style={{ fontSize: '0.8125rem', color: '#334155', marginTop: '0.25rem', lineHeight: 1.5 }}>{msg.text}</div>
                                                            <div style={{ fontSize: '0.5625rem', color: '#94a3b8', marginTop: '0.25rem' }}>{msg.timestamp}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ExpertConsultation;
