import React from 'react';
import type { LucideIcon } from 'lucide-react';

export const PageHeader: React.FC<{
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  gradient?: string;
  action?: React.ReactNode;
}> = ({ icon: Icon, title, subtitle, gradient = 'linear-gradient(145deg, #22c55e, #15803d)', action }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1.15rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
      <div className="al-brand-mark" style={{ background: gradient, boxShadow: '0 8px 18px rgba(15,23,42,0.12)', flexShrink: 0 }}>
        <Icon style={{ width: 18, height: 18, color: 'white' }} />
      </div>
      <div style={{ minWidth: 0 }}>
        <h2 className="al-h1" style={{ fontSize: '1.4rem' }}>{title}</h2>
        {subtitle ? <p className="al-sub">{subtitle}</p> : null}
      </div>
    </div>
    {action}
  </div>
);
