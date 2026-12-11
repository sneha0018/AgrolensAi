import React, { useEffect, useState } from 'react';
import { User, Save, Navigation, Loader2, CheckCircle } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { FarmerProfile as FarmerProfileType } from '../types';
import { resolveGpsLocation } from '../services/locationService';
import { IndiaLocationSelect } from './IndiaLocationSelect';
import { matchIndiaLocation } from '../data/indiaLocations';

const emptyProfile = (): FarmerProfileType => ({
  name: '',
  email: '',
  farmName: '',
  location: '',
  acres: 0,
  soilType: 'Alluvial Loam',
  primaryCrops: [],
  irrigationType: 'Canal',
  phone: '',
});

const loadProfile = (): FarmerProfileType => {
  try {
    const saved = localStorage.getItem('agrolens_farmer_profile');
    if (!saved) return emptyProfile();
    const parsed = JSON.parse(saved);
    return {
      ...emptyProfile(),
      ...parsed,
      location: parsed.location ? (matchIndiaLocation(parsed.location) || parsed.location) : '',
      primaryCrops: Array.isArray(parsed.primaryCrops) ? parsed.primaryCrops : [],
      acres: Number(parsed.acres) || 0,
    };
  } catch {
    return emptyProfile();
  }
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem 0.875rem',
  borderRadius: '0.75rem',
  border: '1px solid #cbd5e1',
  fontSize: '0.9375rem',
  outline: 'none',
  boxSizing: 'border-box',
  background: '#fff',
  color: '#0f172a',
};

interface Props {
  onSaved?: (profile: FarmerProfileType) => void;
}

const FarmerProfile: React.FC<Props> = ({ onSaved }) => {
  const [profile, setProfile] = useState<FarmerProfileType>(loadProfile);
  const [cropsText, setCropsText] = useState(() => loadProfile().primaryCrops.join(', '));
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const next = loadProfile();
    setProfile(next);
    setCropsText(next.primaryCrops.join(', '));
  }, []);

  const update = (field: keyof FarmerProfileType, value: string | number | string[]) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSavedMsg(null);
  };

  const fillFromGps = async () => {
    setGpsLoading(true);
    setGpsError(null);
    try {
      const fix = await resolveGpsLocation();
      update('location', matchIndiaLocation(fix.label) || fix.label);
    } catch (err: any) {
      setGpsError(err?.message || 'Could not read GPS.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSave = () => {
    const next: FarmerProfileType = {
      ...profile,
      name: profile.name.trim(),
      email: profile.email.trim(),
      farmName: profile.farmName.trim(),
      phone: (profile.phone || '').trim(),
      acres: Number(profile.acres) || 0,
      primaryCrops: cropsText.split(',').map((s) => s.trim()).filter(Boolean),
    };
    localStorage.setItem('agrolens_farmer_profile', JSON.stringify(next));
    setProfile(next);
    onSaved?.(next);
    setSavedMsg('Profile saved. You can edit any field and save again.');
  };

  return (
    <div>
      <PageHeader icon={User} title="Farmer Profile" subtitle="Edit your details anytime — all fields are writable" />

      <div style={{ background: 'white', borderRadius: '1.25rem', padding: '1.5rem', border: '1px solid #e2e8f0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Full name</label>
            <input value={profile.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Phone</label>
            <input type="tel" value={profile.phone || ''} onChange={(e) => update('phone', e.target.value)} placeholder="10-digit mobile" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Email</label>
            <input type="email" value={profile.email} onChange={(e) => update('email', e.target.value)} placeholder="you@example.com" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Farm name</label>
            <input value={profile.farmName} onChange={(e) => update('farmName', e.target.value)} placeholder="Farm / FPO name" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Farm size (acres)</label>
            <input type="number" min={0} step={0.1} value={profile.acres || ''} onChange={(e) => update('acres', Number(e.target.value))} placeholder="e.g. 5.5" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Soil type</label>
            <select value={profile.soilType} onChange={(e) => update('soilType', e.target.value)} style={inputStyle}>
              {['Alluvial Loam', 'Black Cotton Soil', 'Red Laterite', 'Sandy Loam', 'Clayey Soil', 'Saline Soil'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>Irrigation type</label>
            <select value={profile.irrigationType} onChange={(e) => update('irrigationType', e.target.value)} style={inputStyle}>
              {['Canal', 'Tube well', 'Drip', 'Sprinkler', 'Rainfed', 'Mixed'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <IndiaLocationSelect value={profile.location} onChange={(location) => update('location', location)} label="Location (India — 100 places)" />
          <button type="button" onClick={fillFromGps} disabled={gpsLoading} style={{
            marginTop: '0.5rem', background: '#ecfdf5', border: '1px solid #bbf7d0', color: '#15803d',
            borderRadius: '0.75rem', padding: '0.5rem 0.75rem', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.75rem'
          }}>
            {gpsLoading ? <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} /> : <Navigation style={{ width: 14, height: 14 }} />}
            Fill location from GPS
          </button>
          {gpsError && <p style={{ color: '#b91c1c', fontSize: '0.75rem', marginTop: '0.35rem' }}>{gpsError}</p>}
        </div>

        <div style={{ marginTop: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.35rem' }}>
            Primary crops (comma separated)
          </label>
          <input
            value={cropsText}
            onChange={(e) => { setCropsText(e.target.value); setSavedMsg(null); }}
            placeholder="Wheat, Rice, Mustard"
            style={inputStyle}
          />
        </div>

        {savedMsg && (
          <div style={{
            marginTop: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.75rem',
            padding: '0.75rem 1rem', color: '#166534', fontSize: '0.8125rem', fontWeight: 600,
            display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            <CheckCircle style={{ width: 16, height: 16 }} /> {savedMsg}
          </div>
        )}

        <button type="button" onClick={handleSave} style={{
          width: '100%', marginTop: '1.25rem', background: 'linear-gradient(135deg, #22c55e, #16a34a)',
          color: 'white', border: 'none', padding: '0.875rem', borderRadius: '0.75rem',
          fontWeight: 700, fontSize: '0.9375rem', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
        }}>
          <Save style={{ width: 18, height: 18 }} /> Save profile
        </button>
      </div>
    </div>
  );
};

export default FarmerProfile;
