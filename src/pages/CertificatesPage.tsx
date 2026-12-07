import React, { useState } from 'react';
import { Award, Download, Mail, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Select } from '@/components/ui/Input';
import { MotionCard, MotionStack } from '@/components/motion';
import { DEFAULT_CERTIFICATE_TEMPLATES } from '@/data/metadata';
import { useCertificatesQuery } from '@/hooks/useDashboardData';
import { DASHBOARD_CONFIG } from '@/data/config';
import { cn, downloadCSV } from '@/lib/utils';

export const CertificatesPage: React.FC = () => {
  const { data: certBundle } = useCertificatesQuery();
  const templates = certBundle?.templates ?? DEFAULT_CERTIFICATE_TEMPLATES;
  const finalistTeams = certBundle?.finalistTeams ?? [];
  const [selectedTpl, setSelectedTpl] = useState(DEFAULT_CERTIFICATE_TEMPLATES[0]);
  const [recipientScope, setRecipientScope] = useState('All Finalist Teams (24)');

  const handleBulkExport = () => {
    downloadCSV(
      'devlinkhub-certificates-qr-manifest.csv',
      ['Team', 'Leader', 'Email', 'Template', 'QR_Verify_URL'],
      finalistTeams.slice(0, 24).map((t, i) => [
        t.name,
        t.leaderName,
        t.leaderEmail,
        selectedTpl.name,
        `https://devlinkhub.dev/verify/DLH-2026-${i + 1}`,
      ])
    );
    toast.success('Certificate manifest generated with QR verification IDs');
  };

  return (
    <MotionStack className="space-y-5">
      <PageHeader
        title="Certificates"
        subtitle="Design verified DevLinkHub credentials with QR verification, batch manifests, and email dispatch."
        secondaryActions={
          <GradientButton variant="outline" onClick={handleBulkExport}>
            <Download className="h-3.5 w-3.5" />
            Download Batch Pack
          </GradientButton>
        }
        action={
          <GradientButton onClick={() => toast.success(`Sent certificates to ${recipientScope}`)}>
            <Mail className="h-3.5 w-3.5" />
            Send by Email
          </GradientButton>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <MotionCard interactive={false} className="saas-card space-y-4 p-5 lg:col-span-4">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">Template Picker</h2>
          <div className="space-y-2">
            {templates.map((tpl) => {
              const active = selectedTpl.id === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTpl(tpl)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition',
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-2)]/40 hover:border-[var(--border-hover)]'
                  )}
                >
                  <div>
                    <p className="text-[13.5px] font-semibold text-[var(--text-primary)]">
                      {tpl.name}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)]">{tpl.subtitle}</p>
                  </div>
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tpl.accent }}
                  />
                </button>
              );
            })}
          </div>

          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]">
              Recipient Cohort
            </label>
            <Select
              value={recipientScope}
              onChange={(e) => setRecipientScope(e.target.value)}
            >
              <option>All Finalist Teams (24)</option>
              <option>All Submitted Teams (294)</option>
              <option>All Verified Builders (1,240)</option>
            </Select>
          </div>
        </MotionCard>

        {/* Live Certificate Preview */}
        <MotionCard interactive={false} className="saas-card p-6 lg:col-span-8">
          <div
            className="relative overflow-hidden rounded-xl border-2 bg-white p-8 text-center text-slate-900 shadow-sm sm:p-10"
            style={{ borderColor: selectedTpl.accent }}
          >
            <div
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: selectedTpl.accent }}
            >
              <Award className="h-6 w-6" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              DevLinkHub Official Credential
            </p>
            <h3 className="mt-3 text-[24px] font-semibold tracking-tight text-slate-950 sm:text-[28px]">
              Certificate of {selectedTpl.name}
            </h3>
            <p className="mt-2 text-[13.5px] text-slate-600">Proudly presented to</p>
            <p className="mt-2 text-[22px] font-semibold text-slate-950">
              {finalistTeams[0]?.leaderName ?? 'Aarav Deshmukh'} ·{' '}
              {finalistTeams[0]?.name ?? 'BuildForge'}
            </p>
            <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-slate-600">
              For outstanding engineering execution during{' '}
              {DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME}.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-[12.5px] text-slate-600">
              <span>{DASHBOARD_CONFIG.ORGANIZER.name}, Lead Organizer</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[12px] font-medium text-slate-800">
                <QrCode className="h-3.5 w-3.5 text-slate-700" />
                Verify: DLH-2026-001
              </span>
            </div>
          </div>
        </MotionCard>
      </div>
    </MotionStack>
  );
};
