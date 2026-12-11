import React from 'react';
import { FileDown } from 'lucide-react';
import { downloadPdfReport, ReportSection } from '../services/pdfReport';

interface Props {
  title: string;
  subtitle?: string;
  filename: string;
  meta?: Record<string, string>;
  sections: ReportSection[];
  disabled?: boolean;
}

const PdfReportButton: React.FC<Props> = ({ title, subtitle, filename, meta, sections, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => downloadPdfReport({ title, subtitle, filename, meta, sections })}
    style={{
      width: '100%',
      marginTop: '1rem',
      background: disabled ? '#94a3b8' : 'linear-gradient(135deg, #0f172a, #1e293b)',
      color: 'white',
      border: 'none',
      padding: '0.75rem 1rem',
      borderRadius: '0.75rem',
      fontWeight: 700,
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
      fontSize: '0.875rem',
    }}
  >
    <FileDown style={{ width: 18, height: 18 }} /> Download detailed PDF report
  </button>
);

export default PdfReportButton;
