import React, { useState } from 'react';
import { Award, Download, Mail, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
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
    toast.success('Certificate ZIP/manifest generated with QR verification IDs');
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="Certificates"
        subtitle="Design verified DevLinkHub credentials with QR verification, bulk export, and email dispatch."
        nextStep="Choose a credential template and download the QR manifest."
        secondaryActions={
          <GradientButton variant="outline" onClick={handleBulkExport}>
            <Download className="h-4 w-4" />
            Download Batch Pack
          </GradientButton>
        }
        action={
          <GradientButton onClick={() => toast.success(`Sent certificates to ${recipientScope}`)}>
            <Mail className="h-4 w-4" />
            Send by Email
          </GradientButton>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <MotionCard interactive={false} className="saas-card space-y-4 p-5 lg:col-span-4">
          <h2 className="font-heading text-base font-bold">Template Picker</h2>
          <div className="space-y-2.5">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTpl(tpl)}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition',
                  selectedTpl.id === tpl.id
                    ? 'border-[#0A0A0A] bg-[#F4F4F5]'
                    : 'border-[var(--border-subtle)]'
                )}
              >
                <div>
                  <p className="font-heading text-sm font-bold">{tpl.name}</p>
                  <p className="text-[13px] text-[var(--text-muted)]">{tpl.subtitle}</p>
                </div>
                <span className="h-4 w-4 rounded-full" style={{ backgroundColor: tpl.accent }} />
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1.5 block text-[13px] font-semibold">Recipient Cohort</label>
            <select
              value={recipientScope}
              onChange={(e) => setRecipientScope(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-sm"
            >
              <option>All Finalist Teams (24)</option>
              <option>All Submitted Teams (294)</option>
              <option>All Verified Builders (1,240)</option>
            </select>
          </div>
        </MotionCard>

        {/* Live Certificate Preview with QR Verification */}
        <MotionCard className="saas-card p-6 lg:col-span-8">
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#0A0A0A] bg-white p-8 text-center text-[#0A0A0A] sm:p-10">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A0A0A] to-[#52525B] text-white">
              <Award className="h-7 w-7" />
            </div>
            <p className="text-[13px] font-bold uppercase tracking-[0.22em] text-[#0A0A0A]">
              DevLinkHub Official Credential
            </p>
            <h3 className="mt-3 font-heading text-2xl font-extrabold sm:text-3xl">
              Certificate of {selectedTpl.name}
            </h3>
            <p className="mt-2 text-sm text-[#3F3F46]">Proudly presented to</p>
            <p className="mt-2 font-heading text-2xl font-bold text-[#0A0A0A]">
              {finalistTeams[0]?.leaderName ?? 'Aarav Deshmukh'} · {finalistTeams[0]?.name ?? 'BuildForge'}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#3F3F46]">
              For outstanding engineering execution during {DASHBOARD_CONFIG.DEFAULT_INITIATIVE_NAME}.
            </p>
            <div className="mt-8 flex items-center justify-between border-t border-[#E4E4E7] pt-4 text-[13px] text-[#3F3F46]">
              <span>{DASHBOARD_CONFIG.ORGANIZER.name}, Lead Organizer</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-semibold text-[#0A0A0A]">
                <QrCode className="h-4 w-4 text-[#0A0A0A]" />
                Verify: DLH-2026-001
              </span>
            </div>
          </div>
        </MotionCard>
      </div>
    </MotionStack>
  );
};
