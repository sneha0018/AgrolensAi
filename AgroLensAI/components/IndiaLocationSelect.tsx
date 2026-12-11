import React from 'react';
import { INDIA_LOCATIONS, matchIndiaLocation } from '../data/indiaLocations';

interface IndiaLocationSelectProps {
  value: string;
  onChange: (location: string) => void;
  label?: string;
  compact?: boolean;
}

export const IndiaLocationSelect: React.FC<IndiaLocationSelectProps> = ({
  value,
  onChange,
  label = 'Location (India)',
  compact = false,
}) => {
  const matched = matchIndiaLocation(value);
  const extra = value && value !== matched && !INDIA_LOCATIONS.includes(value) ? value : '';
  const selectValue = matched || extra || '';

  return (
    <div>
      {label ? (
        <label style={{ display: 'block', fontSize: compact ? '0.6875rem' : '0.75rem', fontWeight: 600, color: compact ? '#94a3b8' : '#64748b', marginBottom: compact ? '0.125rem' : '0.25rem' }}>
          {label}
        </label>
      ) : null}
      <select
        value={selectValue}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: compact ? '0.5rem' : '0.625rem',
          borderRadius: compact ? '0.5rem' : '0.75rem',
          border: '1px solid #e2e8f0',
          fontSize: compact ? '0.8125rem' : '0.875rem',
          boxSizing: 'border-box',
          background: 'white',
        }}
      >
        <option value="">Live GPS (no city fallback)</option>
        {extra ? <option value={extra}>{extra}</option> : null}
        {INDIA_LOCATIONS.map((place) => (
          <option key={place} value={place}>{place}</option>
        ))}
      </select>
    </div>
  );
};
