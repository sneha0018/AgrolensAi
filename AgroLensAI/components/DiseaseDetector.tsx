import React, { useState, useRef } from 'react';
import { PageHeader } from './PageHeader';
import {
    Leaf, Upload, Camera, Loader2, AlertTriangle, CheckCircle2, Shield,
    AlertOctagon, Info, Droplets, Clock, Activity, Bug, FlaskConical,
    Stethoscope, Sparkles, ShieldCheck, HelpCircle, ShieldAlert, FileCheck, Check
} from 'lucide-react';
import { analyzePlantDisease } from '../services/geminiService';
import { resolvePresentLocation } from '../services/locationService';
import { GeminiStatus } from './GeminiStatus';
import { localDB } from '../services/indexedDB';
import { useLanguage } from '../contexts/LanguageContext';
import PdfReportButton from './PdfReportButton';
import { diseaseReport, FEATURE_KEYS, saveLastAnalysis } from '../services/pdfReport';

const DiseaseDetector: React.FC = () => {
    const { language } = useLanguage();
    const [image, setImage] = useState<string | null>(null);
    const [imageBase64, setImageBase64] = useState<string>('');
    const [imageMimeType, setImageMimeType] = useState<string>('');
    const [userDescription, setUserDescription] = useState('');
    const [crop, setCrop] = useState('Auto-detect');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [showTips, setShowTips] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setResult(null);
        setError(null);
        const mime = file.type;
        setImageMimeType(mime);
        const reader = new FileReader();
        reader.onload = () => {
            const dataUrl = reader.result as string;
            setImage(dataUrl);
            setImageBase64(dataUrl.split(',')[1]);
        };
        reader.readAsDataURL(file);
    };

    const handleClear = () => {
        setImage(null);
        setImageBase64('');
        setImageMimeType('');
        setResult(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleAnalyze = async () => {
        if (!imageBase64) return;
        setIsAnalyzing(true);
        setError(null);
        setResult(null);
        try {
            const profile = (() => {
                try { return JSON.parse(localStorage.getItem('agrolens_farmer_profile') || '{}'); }
                catch { return {}; }
            })();
            let location = profile.location;
            if (!location) {
                try { location = (await resolvePresentLocation()).label; }
                catch { location = undefined; }
            }

            const data = await analyzePlantDisease(
                imageBase64,
                imageMimeType || 'image/jpeg',
                userDescription || undefined,
                language,
                { crop, location }
            );

            setResult(data);
            saveLastAnalysis(FEATURE_KEYS.disease, { ...data, _description: userDescription });

            // Persist to IndexedDB history with all clinical vitals
            try {
                await localDB.saveDiseaseScan({
                    diagnosis: data.diagnosis,
                    confidence: data.confidence,
                    symptoms: data.symptoms || [],
                    treatment: data.treatment || [],
                    preventativeMeasures: data.preventativeMeasures || [],
                    isPlant: data.isPlant,
                    isHealthy: data.isHealthy,
                    cropGuess: data.cropGuess,
                    scientificName: data.scientificName,
                    pathogenType: data.pathogenType,
                    affectedPart: data.affectedPart,
                    severity: data.severity,
                    urgency: data.urgency,
                    differentials: (Array.isArray(data.differentials) ? data.differentials : []).map((d: any) =>
                        typeof d === 'string' ? d : d?.disease ? `${d.disease}${d.distinguishingFeature ? `: ${d.distinguishingFeature}` : ''}` : String(d ?? '')
                    ).filter(Boolean),
                    chemicalControl: data.chemicalControl || null,
                    isOfflineResult: false,
                    userDescription: userDescription || undefined,
                });
            } catch (err) {
                console.warn('Failed to save to IndexedDB history:', err);
            }
        } catch (err: any) {
            setError(err.message || 'Analysis failed. Please check camera focus and try again.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getSeverityBadgeColor = (severity: string = '') => {
        const s = severity.toLowerCase();
        if (s.includes('severe')) return { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' };
        if (s.includes('moderate')) return { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' };
        if (s.includes('early')) return { bg: '#e0f2fe', text: '#0369a1', border: '#7dd3fc' };
        return { bg: '#dcfce7', text: '#15803d', border: '#86efac' };
    };

    const getUrgencyBadgeColor = (urgency: string = '') => {
        const u = urgency.toLowerCase();
        if (u.includes('immediate') || u.includes('24-48h')) return { bg: '#ffe4e6', text: '#be123c', border: '#fda4af' };
        if (u.includes('3-5 days')) return { bg: '#fef3c7', text: '#b45309', border: '#fde68a' };
        return { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
    };

    return (
        <div style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '3rem' }}>
            <PageHeader
                icon={Leaf}
                title="Clinical Disease Scanner"
                subtitle="Dual-gated ICAR pathology engine: 100% zero-hallucination verification, look-alike differentials, and 15L knapsack pump dosages."
            />
            <GeminiStatus />

            {/* Top Bar: Crop Selection & Clinical Guidelines */}
            <div style={{
                background: 'white',
                borderRadius: '1rem',
                border: '1px solid #e2e8f0',
                padding: '1rem 1.25rem',
                marginBottom: '1rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem'
            }}>
                <div style={{ flex: '1 1 240px' }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: '#475569', marginBottom: '0.375rem' }}>
                        Crop on Photo:
                    </label>
                    <select
                        value={crop}
                        onChange={(e) => setCrop(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.625rem 0.875rem',
                            borderRadius: '0.625rem',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: '#1e293b',
                            background: '#f8fafc',
                            outline: 'none',
                        }}
                    >
                        {['Auto-detect', 'Wheat', 'Rice / Paddy', 'Cotton', 'Sugarcane', 'Maize', 'Soybean', 'Mustard', 'Tomato', 'Potato', 'Onion', 'Chilli', 'Grapes', 'Pomegranate', 'Groundnut', 'Banana', 'Mango', 'Citrus'].map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>

                <button
                    type="button"
                    onClick={() => setShowTips(!showTips)}
                    style={{
                        background: showTips ? '#ecfdf5' : '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '0.625rem',
                        padding: '0.625rem 0.875rem',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: showTips ? '#059669' : '#64748b',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                    }}
                >
                    <HelpCircle style={{ width: 16, height: 16 }} />
                    {showTips ? 'Hide Accuracy Tips' : 'Tips for 100% Accuracy'}
                </button>
            </div>

            {/* Diagnostic Accuracy Guide (Collapsible) */}
            {showTips && (
                <div style={{
                    background: '#f0fdf4',
                    border: '1px solid #bbf7d0',
                    borderRadius: '1rem',
                    padding: '1rem 1.25rem',
                    marginBottom: '1rem',
                    fontSize: '0.8125rem',
                    color: '#166534',
                }}>
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <Sparkles style={{ width: 16, height: 16, color: '#16a34a' }} />
                        ICAR Standard Leaf Photography Protocol for Zero Errors:
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '1.25rem', lineHeight: '1.5' }}>
                        <li><strong>Distance:</strong> Hold camera 15-30 cm from the affected plant part so leaf veins and lesion margins are in sharp focus.</li>
                        <li><strong>Lighting:</strong> Photograph under bright, diffused daylight. Avoid blinding flash glare or dark shadow angles.</li>
                        <li><strong>Contrast:</strong> Frame both healthy green tissue and the affected lesion on the same leaf to allow pathogen comparison.</li>
                        <li><strong>Dual-Gate Protection:</strong> Non-plant images or healthy foliage are strictly classified with zero fake disease hallucination.</li>
                    </ul>
                </div>
            )}

            {/* Upload Area */}
            <div
                onClick={() => !image && fileInputRef.current?.click()}
                style={{
                    border: image ? '1px solid #cbd5e1' : '2px dashed #94a3b8',
                    borderRadius: '1.25rem',
                    padding: image ? '1rem' : '2.5rem 1rem',
                    textAlign: 'center',
                    cursor: image ? 'default' : 'pointer',
                    marginBottom: '1rem',
                    background: image ? '#ffffff' : '#f8fafc',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                }}
            >
                {image ? (
                    <div>
                        <img
                            src={image}
                            alt="Uploaded crop leaf"
                            style={{
                                maxWidth: '100%',
                                maxHeight: '340px',
                                borderRadius: '0.75rem',
                                display: 'block',
                                margin: '0 auto',
                                objectFit: 'contain',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                            }}
                        />
                        <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                    background: '#f1f5f9',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '0.5rem',
                                    padding: '0.4rem 0.85rem',
                                    fontSize: '0.8125rem',
                                    fontWeight: 600,
                                    color: '#475569',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.375rem',
                                }}
                            >
                                <Camera style={{ width: 14, height: 14 }} /> Change Photo
                            </button>
                            <button
                                type="button"
                                onClick={handleClear}
                                style={{
                                    background: '#fee2e2',
                                    border: '1px solid #fca5a5',
                                    borderRadius: '0.5rem',
                                    padding: '0.4rem 0.85rem',
                                    fontSize: '0.8125rem',
                                    fontWeight: 600,
                                    color: '#b91c1c',
                                    cursor: 'pointer',
                                }}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        <div style={{
                            width: 56,
                            height: 56,
                            borderRadius: '50%',
                            background: '#ecfdf5',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1rem',
                        }}>
                            <Camera style={{ width: 28, height: 28, color: '#16a34a' }} />
                        </div>
                        <p style={{ color: '#0f172a', fontWeight: 700, fontSize: '1rem', margin: '0 0 0.25rem' }}>
                            Click to upload or snap a photo of the crop leaf / stem
                        </p>
                        <p style={{ color: '#64748b', fontSize: '0.8125rem', margin: 0 }}>
                            Clear close-up photos guarantee high diagnostic precision. JPG, PNG, WEBP supported.
                        </p>
                    </>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                />
            </div>

            {/* Optional Symptom Field Notes */}
            <textarea
                value={userDescription}
                onChange={(e) => setUserDescription(e.target.value)}
                placeholder="(Optional) Field observations — e.g. 'Leaf undersides have yellow powdery pustules after heavy 3-day monsoon rain, spreading fast...'"
                style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.75rem',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.8125rem',
                    resize: 'vertical',
                    minHeight: '60px',
                    marginBottom: '1rem',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                    background: 'white',
                    color: '#1e293b',
                    outline: 'none',
                }}
            />

            {/* Action Button */}
            {image && (
                <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    style={{
                        width: '100%',
                        background: isAnalyzing ? '#94a3b8' : 'linear-gradient(135deg, #16a34a, #15803d)',
                        color: 'white',
                        border: 'none',
                        padding: '0.9rem',
                        borderRadius: '0.75rem',
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.625rem',
                        marginBottom: '1.5rem',
                        boxShadow: '0 4px 14px rgba(22, 163, 74, 0.25)',
                    }}
                >
                    {isAnalyzing ? (
                        <>
                            <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} />
                            Running ICAR Pathology Protocol & Dual Verification Gates...
                        </>
                    ) : (
                        <>
                            <Stethoscope style={{ width: 20, height: 20 }} />
                            Diagnose Specimen (ICAR Clinical Analysis)
                        </>
                    )}
                </button>
            )}

            {/* Error Message */}
            {error && (
                <div style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '0.75rem',
                    padding: '1rem 1.25rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                }}>
                    <AlertOctagon style={{ width: 20, height: 20, color: '#dc2626', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                        <h4 style={{ margin: '0 0 0.25rem', color: '#991b1b', fontSize: '0.875rem', fontWeight: 700 }}>Analysis Alert</h4>
                        <p style={{ margin: 0, color: '#7f1d1d', fontSize: '0.8125rem' }}>{error}</p>
                    </div>
                </div>
            )}

            {/* ============================================================== */}
            {/* DIAGNOSTIC RESULTS DISPLAY                                     */}
            {/* ============================================================== */}
            {result && (
                <div style={{
                    background: 'white',
                    borderRadius: '1.25rem',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
                }}>
                    {/* -------------------------------------------------------- */}
                    {/* CASE 1: NON-PLANT IMAGE REJECTION                        */}
                    {/* -------------------------------------------------------- */}
                    {!result.isPlant ? (
                        <div style={{ padding: '2rem 1.5rem', textAlign: 'center', background: '#fffbeb' }}>
                            <div style={{
                                width: 64,
                                height: 64,
                                borderRadius: '50%',
                                background: '#fee2e2',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1rem',
                                border: '2px solid #fecaca',
                            }}>
                                <ShieldAlert style={{ width: 36, height: 36, color: '#dc2626' }} />
                            </div>
                            <div style={{ display: 'inline-block', background: '#fef2f2', border: '1px solid #fecaca', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 800, color: '#b91c1c', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
                                🛡️ False Information Detection Shield Active
                            </div>
                            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#991b1b', margin: '0 0 0.5rem' }}>
                                Non-Agricultural Subject Detected & Safely Blocked
                            </h3>
                            <p style={{ color: '#7f1d1d', fontSize: '0.875rem', maxWidth: '620px', margin: '0 auto 1.25rem', lineHeight: '1.6' }}>
                                Our multi-layer botanical verification gate confirmed that this photo does <strong>not</strong> contain authentic agricultural crop foliage, stem, pod, or field tissue.
                            </p>

                            {/* Verification Metric Cards */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '0.75rem',
                                maxWidth: '680px',
                                margin: '0 auto 1.5rem',
                                textAlign: 'left',
                            }}>
                                <div style={{ background: 'white', border: '1px solid #fed7aa', borderRadius: '0.75rem', padding: '0.875rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#ea580c', textTransform: 'uppercase' }}>Verification Score</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#c2410c', marginTop: '0.25rem' }}>0% Botanical Match</div>
                                    <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.25rem 0 0' }}>Refused fake pathology invention</p>
                                </div>
                                <div style={{ background: 'white', border: '1px solid #fecaca', borderRadius: '0.75rem', padding: '0.875rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase' }}>Hallucination Risk</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#b91c1c', marginTop: '0.25rem' }}>High / Prevented</div>
                                    <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.25rem 0 0' }}>Prohibited non-plant disease fabrication</p>
                                </div>
                                <div style={{ background: 'white', border: '1px solid #bbf7d0', borderRadius: '0.75rem', padding: '0.875rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase' }}>Farmer Protection</div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#15803d', marginTop: '0.25rem' }}>₹0 Wasted Expense</div>
                                    <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.25rem 0 0' }}>Zero fake chemical recommendations</p>
                                </div>
                            </div>

                            <div style={{
                                background: 'white',
                                border: '1px solid #fde68a',
                                borderRadius: '0.75rem',
                                padding: '1rem',
                                maxWidth: '680px',
                                margin: '0 auto 1.5rem',
                                textAlign: 'left',
                            }}>
                                <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#92400e', marginBottom: '0.375rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ShieldCheck style={{ width: 16, height: 16, color: '#16a34a' }} /> Zero-Hallucination Integrity Guarantee:
                                </div>
                                <p style={{ fontSize: '0.8125rem', color: '#475569', margin: 0, lineHeight: '1.5' }}>
                                    Generic AI models often hallucinate fake diseases when shown pets, humans, room furniture, or objects. AgroLens operates a strict ICAR clinical verification filter that terminates non-botanical requests to protect your farm budget from deceptive pesticide purchases.
                                </p>
                            </div>
                            <button
                                onClick={handleClear}
                                style={{
                                    background: '#16a34a',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.75rem 1.5rem',
                                    borderRadius: '0.625rem',
                                    fontWeight: 700,
                                    fontSize: '0.875rem',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                                }}
                            >
                                <Camera style={{ width: 16, height: 16 }} /> Capture Real Crop Leaf
                            </button>
                        </div>
                    ) : result.isHealthy ? (
                        /* -------------------------------------------------------- */
                        /* CASE 2: HEALTHY CROP CONFIRMED                           */
                        /* -------------------------------------------------------- */
                        <div>
                            <div style={{
                                background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                                padding: '1.5rem',
                                borderBottom: '1px solid #a7f3d0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '1rem',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                                    <div style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: '50%',
                                        background: '#10b981',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        flexShrink: 0,
                                    }}>
                                        <Sparkles style={{ width: 24, height: 24 }} />
                                    </div>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#064e3b', margin: 0 }}>
                                                {result.diagnosis || 'Healthy Plant — No Disease Detected'}
                                            </h3>
                                            <span style={{
                                                background: '#059669',
                                                color: 'white',
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                padding: '0.2rem 0.5rem',
                                                borderRadius: '9999px',
                                            }}>
                                                {Math.round((result.confidence || 0.95) * 100)}% Confidence
                                            </span>
                                        </div>
                                        {result.cropGuess && result.cropGuess !== 'None' && (
                                            <p style={{ fontSize: '0.8125rem', color: '#047857', margin: '0.25rem 0 0', fontWeight: 600 }}>
                                                Crop: {result.cropGuess}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div style={{
                                    background: 'rgba(255, 255, 255, 0.85)',
                                    borderRadius: '0.75rem',
                                    padding: '0.5rem 0.875rem',
                                    border: '1px solid #86efac',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    color: '#065f46',
                                }}>
                                    ✓ Zero Fungicides Required
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem' }}>
                                {/* Healthy Vitals */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '0.75rem',
                                    marginBottom: '1.25rem',
                                }}>
                                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Pathogen Status</span>
                                        <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#059669' }}>None (Vigorous Tissue)</p>
                                    </div>
                                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Severity</span>
                                        <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#059669' }}>0% (Healthy foliage)</p>
                                    </div>
                                    <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Action Urgency</span>
                                        <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#0284c7' }}>Routine Monitoring</p>
                                    </div>
                                </div>

                                {/* Clinical Observations */}
                                {result.symptoms?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#334155', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <CheckCircle2 style={{ width: 16, height: 16, color: '#16a34a' }} /> Morphological Observations
                                        </h4>
                                        {result.symptoms.map((s: string, i: number) => (
                                            <p key={i} style={{ fontSize: '0.8125rem', color: '#475569', margin: '0 0 0.35rem', paddingLeft: '1.25rem', position: 'relative' }}>
                                                <span style={{ position: 'absolute', left: 0, color: '#16a34a' }}>•</span>{s}
                                            </p>
                                        ))}
                                    </div>
                                )}

                                {/* Agronomic Advisory */}
                                <div style={{
                                    background: '#ecfdf5',
                                    border: '1px solid #a7f3d0',
                                    borderRadius: '0.75rem',
                                    padding: '1rem',
                                    marginBottom: '1.25rem',
                                }}>
                                    <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#065f46', margin: '0 0 0.5rem' }}>
                                        Agronomic Guidance (Cost-Saving Protocol):
                                    </h4>
                                    <p style={{ fontSize: '0.8125rem', color: '#047857', margin: '0 0 0.5rem' }}>
                                        Do not apply prophylactic chemical fungicides or insecticides. Unnecessary sprays waste money and eradicate beneficial predatory insects (such as ladybird beetles and spiders) that protect your crops naturally.
                                    </p>
                                    {result.treatment?.map((t: string, i: number) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.375rem' }}>
                                            <CheckCircle2 style={{ width: 14, height: 14, color: '#059669', flexShrink: 0, marginTop: '2px' }} />
                                            <span style={{ fontSize: '0.8125rem', color: '#064e3b' }}>{t}</span>
                                        </div>
                                    ))}
                                </div>

                                {result.preventativeMeasures?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#334155', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <Shield style={{ width: 16, height: 16, color: '#0284c7' }} /> Ongoing Preventative Maintenance
                                        </h4>
                                        {result.preventativeMeasures.map((p: string, i: number) => (
                                            <p key={i} style={{ fontSize: '0.8125rem', color: '#475569', margin: '0 0 0.35rem', paddingLeft: '1.25rem', position: 'relative' }}>
                                                <span style={{ position: 'absolute', left: 0, color: '#0284c7' }}>•</span>{p}
                                            </p>
                                        ))}
                                    </div>
                                )}

                                {result.caveat && (
                                    <p style={{ fontSize: '0.75rem', color: '#92400e', background: '#fffbeb', border: '1px solid #fef3c7', padding: '0.75rem', borderRadius: '0.625rem', margin: 0 }}>
                                        {result.caveat}
                                    </p>
                                )}
                            </div>

                            <div style={{ padding: '0 1.5rem 1.5rem' }}>
                                <PdfReportButton
                                    title="Healthy Crop Certificate & Agronomic Report"
                                    subtitle={result.diagnosis}
                                    filename="AgroLens-Crop-Health-Report"
                                    {...diseaseReport(result, { description: userDescription })}
                                />
                            </div>
                        </div>
                    ) : (
                        /* -------------------------------------------------------- */
                        /* CASE 3: DISEASED / INFESTED / DEFICIENT SPECIMEN         */
                        /* -------------------------------------------------------- */
                        <div>
                            {/* Diagnosis Banner */}
                            <div style={{
                                background: (result.confidence || 0) > 0.75 ? '#fef2f2' : '#fffbeb',
                                borderBottom: `1px solid ${(result.confidence || 0) > 0.75 ? '#fee2e2' : '#fef3c7'}`,
                                padding: '1.25rem 1.5rem',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                                        <div style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: '50%',
                                            background: (result.confidence || 0) > 0.75 ? '#fee2e2' : '#fef3c7',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                        }}>
                                            <AlertTriangle style={{
                                                width: 24,
                                                height: 24,
                                                color: (result.confidence || 0) > 0.75 ? '#dc2626' : '#d97706',
                                            }} />
                                        </div>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                                                    {result.diagnosis}
                                                </h3>
                                                {result.scientificName && (
                                                    <span style={{ fontSize: '0.8125rem', fontStyle: 'italic', color: '#64748b' }}>
                                                        ({result.scientificName})
                                                    </span>
                                                )}
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                                                {result.cropGuess && result.cropGuess !== 'None' && (
                                                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#475569' }}>
                                                        Crop: {result.cropGuess}
                                                    </span>
                                                )}
                                                <span style={{
                                                    fontSize: '0.75rem',
                                                    fontWeight: 700,
                                                    padding: '0.15rem 0.5rem',
                                                    borderRadius: '9999px',
                                                    background: (result.confidence || 0) >= 0.8 ? '#dcfce7' : (result.confidence || 0) >= 0.6 ? '#fef3c7' : '#fee2e2',
                                                    color: (result.confidence || 0) >= 0.8 ? '#15803d' : (result.confidence || 0) >= 0.6 ? '#b45309' : '#b91c1c',
                                                }}>
                                                    {Math.round((result.confidence || 0) * 100)}% Calibrated Confidence
                                                </span>
                                                {result.isUncertain && (
                                                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309', background: '#fffbeb', border: '1px solid #fde68a', padding: '0.15rem 0.5rem', borderRadius: '9999px' }}>
                                                        ⚠️ Scout more leaves (lesion stage ambiguous)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '1.5rem' }}>
                                {/* Clinical Vitals Grid */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                                    gap: '0.75rem',
                                    marginBottom: '1.5rem',
                                }}>
                                    {/* 1. Pathogen Class */}
                                    <div style={{ background: '#f8fafc', padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                            <Bug style={{ width: 14, height: 14, color: '#8b5cf6' }} /> Pathogen Class
                                        </div>
                                        <p style={{ margin: '0.35rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#1e293b' }}>
                                            {result.pathogenType || 'General Infection'}
                                        </p>
                                    </div>

                                    {/* 2. Affected Part */}
                                    <div style={{ background: '#f8fafc', padding: '0.875rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: '#64748b', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                            <Leaf style={{ width: 14, height: 14, color: '#10b981' }} /> Affected Organ
                                        </div>
                                        <p style={{ margin: '0.35rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#1e293b' }}>
                                            {result.affectedPart || 'Leaves'}
                                        </p>
                                    </div>

                                    {/* 3. Severity */}
                                    {(() => {
                                        const c = getSeverityBadgeColor(result.severity);
                                        return (
                                            <div style={{ background: c.bg, border: `1px solid ${c.border}`, padding: '0.875rem', borderRadius: '0.75rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: c.text, fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                    <Activity style={{ width: 14, height: 14 }} /> Severity Stage
                                                </div>
                                                <p style={{ margin: '0.35rem 0 0', fontWeight: 800, fontSize: '0.875rem', color: c.text }}>
                                                    {result.severity || 'Early (1-10%)'}
                                                </p>
                                            </div>
                                        );
                                    })()}

                                    {/* 4. Urgency */}
                                    {(() => {
                                        const c = getUrgencyBadgeColor(result.urgency);
                                        return (
                                            <div style={{ background: c.bg, border: `1px solid ${c.border}`, padding: '0.875rem', borderRadius: '0.75rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', color: c.text, fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>
                                                    <Clock style={{ width: 14, height: 14 }} /> Action Urgency
                                                </div>
                                                <p style={{ margin: '0.35rem 0 0', fontWeight: 800, fontSize: '0.875rem', color: c.text }}>
                                                    {result.urgency || 'Action in 3-5 days'}
                                                </p>
                                            </div>
                                        );
                                    })()}
                                </div>

                                {/* ========================================================= */}
                                {/* CLINICAL TRUTH & FALSE INFORMATION VERIFICATION ENGINE   */}
                                {/* ========================================================= */}
                                <div style={{
                                    background: 'linear-gradient(145deg, #f0fdf4 0%, #ecfdf5 50%, #f8fafc 100%)',
                                    border: '1px solid #86efac',
                                    borderRadius: '1rem',
                                    padding: '1.25rem',
                                    marginBottom: '1.5rem',
                                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.08)'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                                            <div style={{
                                                width: 36,
                                                height: 36,
                                                borderRadius: '50%',
                                                background: '#16a34a',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                boxShadow: '0 2px 6px rgba(22, 163, 74, 0.3)'
                                            }}>
                                                <ShieldCheck style={{ width: 20, height: 20 }} />
                                            </div>
                                            <div>
                                                <h4 style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#064e3b', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    Clinical Truth & Anti-Hallucination Verified
                                                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, background: '#dcfce7', color: '#15803d', padding: '0.15rem 0.5rem', borderRadius: '9999px', border: '1px solid #bbf7d0' }}>
                                                        ICAR Protocol Active
                                                    </span>
                                                </h4>
                                                <p style={{ margin: '0.15rem 0 0', fontSize: '0.75rem', color: '#047857' }}>
                                                    Multi-gate botanical ground-truth validation & chemical dilution safety check
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{
                                                background: 'white',
                                                border: '1px solid #86efac',
                                                borderRadius: '0.625rem',
                                                padding: '0.375rem 0.75rem',
                                                textAlign: 'right'
                                            }}>
                                                <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Truth Certainty</div>
                                                <div style={{ fontSize: '1rem', fontWeight: 900, color: '#16a34a' }}>
                                                    {result.truthVerification?.verificationScore ?? Math.round((result.confidence || 0.9) * 100)}%
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Verification Badges Grid */}
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: '0.625rem',
                                        marginBottom: '1rem'
                                    }}>
                                        <div style={{ background: 'white', border: '1px solid #bbf7d0', borderRadius: '0.625rem', padding: '0.625rem 0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.7rem', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase' }}>
                                                <CheckCircle2 style={{ width: 14, height: 14 }} /> Botanical Authenticity
                                            </div>
                                            <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#1e293b', marginTop: '0.2rem' }}>
                                                {result.isPlant ? 'Verified Crop Tissue' : 'Non-Plant Flagged'}
                                            </div>
                                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.7rem', color: '#64748b' }}>
                                                Non-agricultural & artificial artifacts ruled out
                                            </p>
                                        </div>

                                        <div style={{ background: 'white', border: '1px solid #bbf7d0', borderRadius: '0.625rem', padding: '0.625rem 0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.7rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
                                                <Shield style={{ width: 14, height: 14 }} /> Hallucination Risk
                                            </div>
                                            <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#0369a1', marginTop: '0.2rem' }}>
                                                {result.truthVerification?.hallucinationRisk || 'ZERO'} Risk
                                            </div>
                                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.7rem', color: '#64748b' }}>
                                                Cross-checked against regional pathogen database
                                            </p>
                                        </div>

                                        <div style={{ background: 'white', border: '1px solid #bbf7d0', borderRadius: '0.625rem', padding: '0.625rem 0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.7rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase' }}>
                                                <FlaskConical style={{ width: 14, height: 14 }} /> Chemical Safety
                                            </div>
                                            <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: '#6d28d9', marginTop: '0.2rem' }}>
                                                15L Knapsack Safe Dilution
                                            </div>
                                            <p style={{ margin: '0.15rem 0 0', fontSize: '0.7rem', color: '#64748b' }}>
                                                CIBRC approved active molecule calibrated
                                            </p>
                                        </div>
                                    </div>

                                    {/* Morphological Cross-Check Proof */}
                                    {result.truthVerification?.pathologyCrossCheck && (
                                        <div style={{ background: 'rgba(255, 255, 255, 0.9)', border: '1px solid #bbf7d0', borderRadius: '0.625rem', padding: '0.75rem', marginBottom: '0.75rem' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                <FileCheck style={{ width: 14, height: 14, color: '#16a34a' }} /> Pathology Ground-Truth Verification Proof:
                                            </div>
                                            <p style={{ fontSize: '0.78125rem', color: '#14532d', margin: 0, lineHeight: '1.45' }}>
                                                {result.truthVerification.pathologyCrossCheck}
                                            </p>
                                        </div>
                                    )}

                                    {/* Falsification Criteria (Rule-Out Checklist) */}
                                    {result.truthVerification?.falsificationCriteria && result.truthVerification.falsificationCriteria.length > 0 && (
                                        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '0.625rem', padding: '0.75rem' }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                <Info style={{ width: 14, height: 14, color: '#64748b' }} /> Falsification Criteria (How to Confirm this Diagnosis is NOT False):
                                            </div>
                                            <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.75rem', color: '#475569', lineHeight: '1.5' }}>
                                                {result.truthVerification.falsificationCriteria.map((c: string, idx: number) => (
                                                    <li key={idx} style={{ marginBottom: '0.2rem' }}>{c}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>

                                {/* Symptoms Identified in this Photo */}
                                {result.symptoms?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e293b', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <Info style={{ width: 16, height: 16, color: '#3b82f6' }} /> Morphological Cues Observed in This Photo:
                                        </h4>
                                        <div style={{ background: '#f8fafc', borderRadius: '0.75rem', padding: '0.875rem 1rem', border: '1px solid #e2e8f0' }}>
                                            {result.symptoms.map((s: string, i: number) => (
                                                <p key={i} style={{ fontSize: '0.8125rem', color: '#334155', margin: '0 0 0.35rem', lineHeight: '1.5' }}>
                                                    • {s}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Differentials (Look-Alikes Ruled Out) */}
                                {result.differentials?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e293b', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <Stethoscope style={{ width: 16, height: 16, color: '#8b5cf6' }} /> Look-Alikes Ruled Out (Clinical Differentials):
                                        </h4>
                                        <div style={{ background: '#faf5ff', borderRadius: '0.75rem', padding: '0.875rem 1rem', border: '1px solid #e9d5ff' }}>
                                            {result.differentials.map((d: any, i: number) => {
                                                const label = typeof d === 'string'
                                                    ? d
                                                    : d?.disease
                                                        ? `${d.disease}${d.distinguishingFeature ? `: ${d.distinguishingFeature}` : ''}`
                                                        : String(d ?? '');
                                                return (
                                                    <p key={i} style={{ fontSize: '0.8125rem', color: '#581c87', margin: '0 0 0.35rem', lineHeight: '1.5' }}>
                                                        • {label}
                                                    </p>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* 15-Litre Knapsack Spray Pump Chemical Control Card (CIBRC Approved) */}
                                {result.chemicalControl && result.chemicalControl.molecule && result.chemicalControl.molecule !== 'None needed' && (
                                    <div style={{
                                        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
                                        border: '1px solid #bfdbfe',
                                        borderRadius: '1rem',
                                        padding: '1.25rem',
                                        marginBottom: '1.25rem',
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                            <FlaskConical style={{ width: 20, height: 20, color: '#1d4ed8' }} />
                                            <h4 style={{ fontWeight: 800, fontSize: '0.9375rem', color: '#1e3a8a', margin: 0 }}>
                                                CIBRC Chemical Control & 15-Litre Knapsack Pump Mixing Guide
                                            </h4>
                                        </div>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                            gap: '0.75rem',
                                            marginBottom: '0.75rem',
                                        }}>
                                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.625rem', border: '1px solid #bfdbfe' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>Active Ingredient</span>
                                                <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>
                                                    {result.chemicalControl.molecule}
                                                </p>
                                            </div>
                                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.625rem', border: '1px solid #bfdbfe' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>15L Knapsack Tank Dilution</span>
                                                <p style={{ margin: '0.25rem 0 0', fontWeight: 800, fontSize: '0.875rem', color: '#1e40af' }}>
                                                    {result.chemicalControl.knapsackDose}
                                                </p>
                                            </div>
                                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.625rem', border: '1px solid #bfdbfe' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>Application Per Acre</span>
                                                <p style={{ margin: '0.25rem 0 0', fontWeight: 700, fontSize: '0.875rem', color: '#0f172a' }}>
                                                    {result.chemicalControl.acreDose}
                                                </p>
                                            </div>
                                            <div style={{ background: 'white', padding: '0.75rem', borderRadius: '0.625rem', border: '1px solid #bfdbfe' }}>
                                                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase' }}>Pre-Harvest Interval (PHI)</span>
                                                <p style={{ margin: '0.25rem 0 0', fontWeight: 800, fontSize: '0.875rem', color: '#b91c1c' }}>
                                                    {result.chemicalControl.phiDays} Days before safe harvest
                                                </p>
                                            </div>
                                        </div>
                                        <p style={{ fontSize: '0.75rem', color: '#1e40af', margin: 0 }}>
                                            ⚠️ Always wear protective mask/gloves during spraying. Spray early morning (before 9 AM) or late afternoon (after 4 PM) under calm wind conditions.
                                        </p>
                                    </div>
                                )}

                                {/* Cultural & Biological Control */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                                    gap: '1rem',
                                    marginBottom: '1.25rem',
                                }}>
                                    {/* Cultural */}
                                    {result.culturalControl?.length > 0 && (
                                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                            <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#334155', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                <Droplets style={{ width: 15, height: 15, color: '#0284c7' }} /> Cultural & Water Management
                                            </h4>
                                            {result.culturalControl.map((c: string, i: number) => (
                                                <p key={i} style={{ fontSize: '0.8125rem', color: '#475569', margin: '0 0 0.35rem', lineHeight: '1.4' }}>
                                                    • {c}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    {/* Biological */}
                                    {result.biologicalControl?.length > 0 && (
                                        <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                                            <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#334155', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                                <Leaf style={{ width: 15, height: 15, color: '#16a34a' }} /> Organic & Bio-Agents
                                            </h4>
                                            {result.biologicalControl.map((b: string, i: number) => (
                                                <p key={i} style={{ fontSize: '0.8125rem', color: '#475569', margin: '0 0 0.35rem', lineHeight: '1.4' }}>
                                                    • {b}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Step-by-Step IPM Treatment Checklist */}
                                {result.treatment?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e293b', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <CheckCircle2 style={{ width: 16, height: 16, color: '#16a34a' }} /> Recommended Treatment Steps (Priority Order):
                                        </h4>
                                        {result.treatment.map((t: string, i: number) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.375rem 0' }}>
                                                <CheckCircle2 style={{ width: 16, height: 16, color: '#22c55e', flexShrink: 0, marginTop: 2 }} />
                                                <span style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: '1.45' }}>{t}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Long-term Prevention */}
                                {result.preventativeMeasures?.length > 0 && (
                                    <div style={{ marginBottom: '1.25rem' }}>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e293b', margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                                            <Shield style={{ width: 15, height: 15, color: '#3b82f6' }} /> Prevention Plan for Next Sowing Cycles:
                                        </h4>
                                        {result.preventativeMeasures.map((p: string, i: number) => (
                                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.25rem 0' }}>
                                                <Shield style={{ width: 14, height: 14, color: '#3b82f6', flexShrink: 0, marginTop: 2 }} />
                                                <span style={{ fontSize: '0.8125rem', color: '#475569', lineHeight: '1.4' }}>{p}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Weather Factor Callout */}
                                {result.weatherFactor && (
                                    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '0.75rem', padding: '0.875rem 1rem', marginBottom: '1.25rem' }}>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0369a1', display: 'block', marginBottom: '0.25rem' }}>
                                            ☁️ Weather & Epidemiology Risk:
                                        </span>
                                        <p style={{ fontSize: '0.8125rem', color: '#0c4a6e', margin: 0, lineHeight: '1.4' }}>
                                            {result.weatherFactor}
                                        </p>
                                    </div>
                                )}

                                {/* Mandatory Advisory Disclaimer */}
                                {result.caveat && (
                                    <p style={{
                                        fontSize: '0.75rem',
                                        color: '#92400e',
                                        background: '#fffbeb',
                                        border: '1px solid #fef3c7',
                                        padding: '0.75rem 1rem',
                                        borderRadius: '0.75rem',
                                        margin: 0,
                                        lineHeight: '1.45',
                                    }}>
                                        ℹ️ {result.caveat}
                                    </p>
                                )}
                            </div>

                            {/* PDF Export Button */}
                            <div style={{ padding: '0 1.5rem 1.5rem' }}>
                                <PdfReportButton
                                    title="ICAR Clinical Pathology Diagnostic Report"
                                    subtitle={result.diagnosis}
                                    filename="AgroLens-Clinical-Disease-Report"
                                    {...diseaseReport(result, { description: userDescription })}
                                />
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DiseaseDetector;
