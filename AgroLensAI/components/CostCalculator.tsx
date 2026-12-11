import React, { useState } from 'react';
import { PageHeader } from './PageHeader';
import { Calculator, Plus, Trash2, IndianRupee, Loader2, ExternalLink } from 'lucide-react';
import { CostItem } from '../types';
import { GeminiStatus } from './GeminiStatus';
import { getCostEstimate } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { readSavedIndiaLocation } from '../data/indiaLocations';
import PdfReportButton from './PdfReportButton';
import { costReport, FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';

const CostCalculator: React.FC = () => {
    const { language } = useLanguage();
    const [crop, setCrop] = useState('Wheat');
    const [landSize, setLandSize] = useState('5');
    const [location, setLocation] = useState(readSavedIndiaLocation);
    const [items, setItems] = useState<CostItem[]>([]);
    const [sources, setSources] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasGenerated, setHasGenerated] = useState(false);

    const handleGenerate = async () => {
        setIsLoading(true); setError(null);
        try {
            const data = await getCostEstimate(crop, landSize, location, language);
            setItems(data.items || []);
            setSources(data.sources || []);
            setHasGenerated(true);
            saveLastAnalysis(FEATURE_KEYS.cost, { items: data.items || [], crop, landSize, location });
        } catch (err: any) {
            setError(err.message || 'Cost estimation failed.');
        } finally {
            setIsLoading(false);
        }
    };

    const persistCost = (nextItems: CostItem[]) => {
        saveLastAnalysis(FEATURE_KEYS.cost, { items: nextItems, crop, landSize, location });
    };

    const addItem = () => {
        const next = [...items, { id: Date.now().toString(), category: 'Other', name: '', amount: 0 }];
        setItems(next);
        persistCost(next);
    };

    const removeItem = (id: string) => {
        const next = items.filter(i => i.id !== id);
        setItems(next);
        persistCost(next);
    };
    const updateItem = (id: string, field: string, value: any) => {
        const next = items.map(i => i.id === id ? { ...i, [field]: value } : i);
        setItems(next);
        persistCost(next);
    };
    const total = items.reduce((sum, i) => sum + (i.amount || 0), 0);

    return (
        <div>
            <PageHeader icon={Calculator} title="Cost Calculator" subtitle="Gemini local-rate estimates you can edit before you spend." gradient="linear-gradient(145deg, #ef4444, #dc2626)" />
            <GeminiStatus />

            {/* Input Form */}
            <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0', marginBottom: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Crop</label>
                        <select value={crop} onChange={e => setCrop(e.target.value)} style={{ width: '100%', padding: '0.625rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.875rem' }}>
                            {['Wheat', 'Rice', 'Cotton', 'Sugarcane', 'Maize', 'Soybean', 'Mustard', 'Gram', 'Onion', 'Tomato', 'Potato'].map(c => <option key={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Area (Acres)</label>
                        <input type="number" value={landSize} onChange={e => setLandSize(e.target.value)} style={{ width: '100%', padding: '0.625rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '0.875rem', boxSizing: 'border-box' }} />
                    </div>
                    <div>
                        <IndiaLocationSelect value={location} onChange={setLocation} label="Place (blank = live GPS)" />
                    </div>
                </div>
                <button onClick={handleGenerate} disabled={isLoading} style={{
                    width: '100%', background: isLoading ? '#94a3b8' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                    color: 'white', border: 'none', padding: '0.75rem', borderRadius: '0.75rem', fontWeight: 700,
                    cursor: isLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                }}>
                    {isLoading ? <><Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} /> Calculating with AI...</> : <><Calculator style={{ width: 18, height: 18 }} /> Generate Cost Estimate</>}
                </button>
            </div>

            {error && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
                    <p style={{ color: '#991b1b', fontSize: '0.875rem' }}>{error}</p>
                </div>
            )}

            {hasGenerated && (
                <>
                    {/* Total Card */}
                    <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: '1.25rem', padding: '1.5rem', color: 'white', marginBottom: '1.5rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.7, marginBottom: '0.25rem' }}>TOTAL ESTIMATED COST</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <IndianRupee style={{ width: 28, height: 28 }} />
                            <span style={{ fontSize: '2rem', fontWeight: 800 }}>{total.toLocaleString('en-IN')}</span>
                        </div>
                        <div style={{ fontSize: '0.8125rem', opacity: 0.7, marginTop: '0.25rem' }}>{items.length} line items • {crop} on {landSize} acres</div>
                    </div>

                    {/* Cost Items */}
                    <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
                        {items.map(item => (
                            <div key={item.id} style={{ background: 'white', borderRadius: '0.75rem', padding: '0.75rem 1rem', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0f172a' }}>{item.name}</div>
                                    <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>{item.category}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontSize: '0.9375rem', fontWeight: 800, color: '#0f172a' }}>₹{(item.amount || 0).toLocaleString('en-IN')}</span>
                                    <button onClick={() => removeItem(item.id)} style={{ background: '#fef2f2', border: 'none', borderRadius: '0.375rem', padding: '0.375rem', cursor: 'pointer' }}>
                                        <Trash2 style={{ width: 12, height: 12, color: '#ef4444' }} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button onClick={addItem} style={{
                        width: '100%', background: '#f0fdf4', color: '#16a34a', border: '1px dashed #86efac',
                        padding: '0.625rem', borderRadius: '0.75rem', fontWeight: 700, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8125rem', marginBottom: '1rem'
                    }}>
                        <Plus style={{ width: 16, height: 16 }} /> Add Custom Item
                    </button>

                    {sources?.length > 0 && (
                        <div style={{ background: 'white', borderRadius: '1rem', padding: '1rem', border: '1px solid #e2e8f0' }}>
                            <h4 style={{ fontWeight: 700, color: '#334155', fontSize: '0.8125rem', marginBottom: '0.5rem' }}>Sources</h4>
                            {sources.map((s: any, i: number) => (
                                <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: '#3b82f6', textDecoration: 'none', padding: '0.125rem 0' }}>
                                    <ExternalLink style={{ width: 12, height: 12 }} /> {s.title}
                                </a>
                            ))}
                        </div>
                    )}
                    <PdfReportButton
                        title="Cost Calculator — Detailed Summation"
                        subtitle={`${crop} on ${landSize} acres at ${location}`}
                        filename="AgroLens-Cost-Report"
                        {...costReport(items, total, { Crop: crop, Area: `${landSize} acres`, Location: location })}
                    />
                </>
            )}
        </div>
    );
};

export default CostCalculator;
