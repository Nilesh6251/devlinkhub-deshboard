import React from 'react';
import { Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useAppStore } from '@/store/useAppStore';

export const LanguageToggle: React.FC = () => {
  const { locale, setLocale } = useAppStore();

  const toggle = () => {
    const next = locale === 'EN' ? 'HI' : 'EN';
    setLocale(next);
    toast.success(next === 'HI' ? 'भाषा हिन्दी में बदली गई' : 'Language set to English');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle language between English and Hindi"
      title="Switch EN / HI"
      className="inline-flex h-10 min-w-[40px] items-center justify-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:bg-[#F4F4F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
    >
      <Globe className="h-4 w-4 text-[var(--text-primary)]" />
      <span>{locale}</span>
    </button>
  );
};
