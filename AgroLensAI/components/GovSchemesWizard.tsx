import React, { useState } from 'react';
import { Building2, ExternalLink, IndianRupee, Loader2, Send } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { GeminiStatus } from './GeminiStatus';
import { askSemanticFaq } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const schemes = [
    { name: 'PM-KISAN', desc: 'Direct income support of ₹6,000/year to farmer families', amount: '₹6,000/year', status: 'Active', color: '#22c55e', url: 'https://pmkisan.gov.in/' },
    { name: 'PM Fasal Bima Yojana', desc: 'Crop insurance at minimal premium rates', amount: 'Varies', status: 'Active', color: '#3b82f6', url: 'https://pmfby.gov.in/' },
    { name: 'Kisan Credit Card', desc: 'Short-term credit for crop production', amount: 'Up to ₹3L', status: 'Apply Now', color: '#f59e0b', url: 'https://www.myscheme.gov.in/' },
    { name: 'Soil Health Card', desc: 'Free soil testing and nutrient recommendations', amount: 'Free', status: 'Active', color: '#a855f7', url: 'https://www.soilhealth.dac.gov.in/' },
    { name: 'eNAM (e-Market)', desc: 'Online trading platform for agricultural commodities', amount: 'Free', status: 'Active', color: '#06b6d4', url: 'https://enam.gov.in/' },
    { name: 'PM Krishi Sinchai Yojana', desc: 'Micro-irrigation subsidy (drip/sprinkler)', amount: 'Up to 55%', status: 'Active', color: '#10b981', url: 'https://pmksy.gov.in/' },
];

const GovSchemesWizard: React.FC = () => {
    const { language } = useLanguage();
    const [question, setQuestion] = useState('Am I eligible for PM-KISAN? What documents are needed?');
    const [loading, setLoading] = useState(false);
    const [answer, setAnswer] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const ask = async (q: string) => {
        const text = q.trim();
        if (!text) return;
        setLoading(true); setError(null); setAnswer(null);
        try {
            const data = await askSemanticFaq(
                text,
                'Indian central/state farm schemes (PM-KISAN, PMFBY, KCC, PMKSY, Soil Health Card, eNAM). Do not invent rupee amounts or eligibility as if approved. Point farmer to official portals.',
                language,
            );
            setAnswer(data.answer);
        } catch (err: any) {
            setError(err?.message || 'Could not answer scheme question.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <PageHeader icon={Building2} title="Govt Schemes" subtitle="Official portals plus Gemini eligibility guidance — not a sanction letter" gradient="linear-gradient(145deg, #6366f1, #4f46e5)" />
            <GeminiStatus />
            <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', border: '1px solid #e2e8f0', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: 8 }}>ASK GEMINI ABOUT A SCHEME</div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <input value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && ask(question)}
                        style={{ flex: 1, padding: '0.65rem 0.85rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }} />
                    <button type="button" onClick={() => ask(question)} disabled={loading} style={{ background: '#4f46e5', color: 'white', border: 'none', borderRadius: '0.75rem', padding: '0 1rem', cursor: 'pointer' }}>
                        {loading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <Send style={{ width: 16, height: 16 }} />}
                    </button>
                </div>
                {error && <p style={{ color: '#991b1b', fontSize: 13, marginTop: 8 }}>{error}</p>}
                {answer && <p style={{ fontSize: 14, color: '#334155', lineHeight: 1.6, marginTop: 10, whiteSpace: 'pre-wrap' }}>{answer}</p>}
            </div>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
                {schemes.map((s, i) => (
                    <div key={i} style={{
                        background: 'white', borderRadius: '1rem', padding: '1.25rem',
                        border: '1px solid #e2e8f0', borderLeft: `4px solid ${s.color}`
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.25rem' }}>{s.name}</div>
                                <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>{s.desc}</div>
                            </div>
                            <span style={{
                                background: `${s.color}15`, color: s.color, padding: '0.25rem 0.625rem',
                                borderRadius: '0.5rem', fontSize: '0.6875rem', fontWeight: 700, whiteSpace: 'nowrap'
                            }}>{s.status}</span>
                        </div>
                        <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <IndianRupee style={{ width: 14, height: 14, color: '#64748b' }} />
                            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#334155' }}>{s.amount}</span>
                            <a href={s.url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#4f46e5', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                Official site <ExternalLink style={{ width: 12, height: 12 }} />
                            </a>
                            <button type="button" onClick={() => ask(`Explain ${s.name} eligibility, documents, and how to apply. Do not invent a sanctioned amount.`)} style={{ border: 'none', background: '#eef2ff', color: '#4338ca', borderRadius: 8, padding: '4px 8px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                                Ask AI
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GovSchemesWizard;
