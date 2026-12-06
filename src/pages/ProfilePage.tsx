import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Camera,
  CheckCircle2,
  Github,
  Globe,
  Linkedin,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { MotionCard, MotionStack } from '@/components/motion';
import { useAppStore } from '@/store/useAppStore';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Valid email required'),
  city: z.string().trim().min(2, 'City is required'),
  college: z.string().trim().optional(),
  bio: z.string().max(280, 'Bio must be 280 characters or less').optional(),
  githubUrl: z
    .string()
    .trim()
    .refine((v) => !v || v.startsWith('http://') || v.startsWith('https://'), 'Must start with https://')
    .optional(),
  linkedinUrl: z
    .string()
    .trim()
    .refine((v) => !v || v.startsWith('http://') || v.startsWith('https://'), 'Must start with https://')
    .optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const ProfilePage: React.FC = () => {
  const organizer = useAppStore((s) => s.organizer);
  const updateOrganizer = useAppStore((s) => s.updateOrganizer);
  const [skills, setSkills] = useState<string[]>(organizer.skills ?? []);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: organizer.name,
      email: organizer.email,
      city: organizer.city,
      college: organizer.college ?? '',
      bio: organizer.bio ?? '',
      githubUrl: organizer.githubUrl ?? '',
      linkedinUrl: organizer.linkedinUrl ?? '',
    },
  });

  useEffect(() => {
    form.reset({
      name: organizer.name,
      email: organizer.email,
      city: organizer.city,
      college: organizer.college ?? '',
      bio: organizer.bio ?? '',
      githubUrl: organizer.githubUrl ?? '',
      linkedinUrl: organizer.linkedinUrl ?? '',
    });
    setSkills(organizer.skills ?? []);
  }, [organizer, form]);

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (skills.includes(clean)) {
      setSkillInput('');
      return;
    }
    const next = [...skills, clean];
    setSkills(next);
    updateOrganizer({ skills: next });
    setSkillInput('');
    setSavedAt('Just now');
  };

  const removeSkill = (target: string) => {
    const next = skills.filter((s) => s !== target);
    setSkills(next);
    updateOrganizer({ skills: next });
    setSavedAt('Just now');
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSrc(reader.result);
        setCropZoom(1);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const applyCroppedPhoto = () => {
    if (!cropSrc) return;
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const minSide = Math.min(img.width, img.height);
        const cropSide = minSide / cropZoom;
        const sx = (img.width - cropSide) / 2;
        const sy = (img.height - cropSide) / 2;
        ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);
        const cropped = canvas.toDataURL('image/jpeg', 0.88);
        updateOrganizer({ avatarUrl: cropped });
        setSavedAt('Just now');
        toast.success('Profile photo updated');
      }
      setCropSrc(null);
    };
    img.src = cropSrc;
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 240));
    updateOrganizer({
      ...values,
      skills,
    });
    setSaving(false);
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    toast.success('Profile saved successfully');
  };

  return (
    <MotionStack className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="Manage your public developer & organizer profile, photo, skills, and links."
        action={
          savedAt ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F8EE] px-3 py-1 text-[13px] font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved {savedAt}
            </span>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Photo & Identity Card */}
        <MotionCard className="saas-card space-y-5 p-6 lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <Avatar name={organizer.name} src={organizer.avatarUrl} size="xl" />
            <h2 className="mt-4 font-heading text-lg font-bold text-[var(--text-primary)]">
              {organizer.name}
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">{organizer.email}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              <span className="rounded-full bg-black/5 px-2.5 py-0.5 text-[12px] font-semibold text-[#0A0A0A] dark:bg-white/10 dark:text-white">
                {organizer.role}
              </span>
              <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--text-secondary)]">
                {organizer.level}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onFileSelect}
              className="hidden"
            />

            <div className="mt-5 flex w-full flex-col gap-2">
              <GradientButton
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <Camera className="h-4 w-4" />
                Upload &amp; Crop Photo
              </GradientButton>
              {organizer.avatarUrl && (
                <GradientButton
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    updateOrganizer({ avatarUrl: '' });
                    toast.info('Reverted to initials avatar');
                  }}
                  className="w-full text-[#DC2626]"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove Photo
                </GradientButton>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <label className="mb-2 block text-[13px] font-bold text-[var(--text-primary)]">
              Skills Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-lg bg-black/5 px-2.5 py-1 text-[13px] font-semibold text-[#0A0A0A] dark:bg-white/10 dark:text-white"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded p-0.5 hover:bg-black/10 dark:hover:bg-white/15"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add skill (e.g. Go, Figma)"
                className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3 text-sm text-[var(--text-primary)] dark:bg-white/5"
              />
              <GradientButton type="button" size="sm" onClick={addSkill} aria-label="Add skill">
                <Plus className="h-4 w-4" />
              </GradientButton>
            </div>
          </div>
        </MotionCard>

        {/* Details Form */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="saas-card space-y-5 p-6 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="mb-1.5 block text-[13px] font-semibold">
                Full Name
              </label>
              <input
                id="prof-name"
                {...form.register('name')}
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
              {form.formState.errors.name && (
                <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="prof-email" className="mb-1.5 block text-[13px] font-semibold">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                {...form.register('email')}
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
              {form.formState.errors.email && (
                <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="prof-city" className="mb-1.5 block text-[13px] font-semibold">
                City / Location
              </label>
              <input
                id="prof-city"
                {...form.register('city')}
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
              {form.formState.errors.city && (
                <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.city.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="prof-college" className="mb-1.5 block text-[13px] font-semibold">
                College / Organization
              </label>
              <input
                id="prof-college"
                {...form.register('college')}
                placeholder="e.g. IIIT Hyderabad"
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prof-bio" className="mb-1.5 block text-[13px] font-semibold">
              Bio
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              {...form.register('bio')}
              placeholder="Tell developers and co-organizers what you build..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] p-3.5 text-sm dark:bg-white/5"
            />
            {form.formState.errors.bio && (
              <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.bio.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-github" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold">
                <Github className="h-3.5 w-3.5" />
                GitHub URL
              </label>
              <input
                id="prof-github"
                {...form.register('githubUrl')}
                placeholder="https://github.com/username"
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
              {form.formState.errors.githubUrl && (
                <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.githubUrl.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="prof-linkedin" className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold">
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn URL
              </label>
              <input
                id="prof-linkedin"
                {...form.register('linkedinUrl')}
                placeholder="https://linkedin.com/in/username"
                className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[#FAFAFA] px-3.5 text-sm dark:bg-white/5"
              />
              {form.formState.errors.linkedinUrl && (
                <p className="mt-1 text-[13px] text-[#DC2626]">{form.formState.errors.linkedinUrl.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
            <span className="flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
              <Globe className="h-4 w-4" />
              Persisted locally in your workspace store
            </span>
            <GradientButton type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              Save Profile
            </GradientButton>
          </div>
        </form>
      </div>

      {/* Photo Crop Modal */}
      <Modal
        open={Boolean(cropSrc)}
        onOpenChange={(open) => {
          if (!open) setCropSrc(null);
        }}
        title="Crop Profile Photo"
        description="Adjust zoom to frame your square avatar."
        size="sm"
      >
        {cropSrc && (
          <div className="space-y-4">
            <div className="mx-auto h-48 w-48 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-zinc-100">
              <img
                src={cropSrc}
                alt="Crop preview"
                style={{ transform: `scale(${cropZoom})` }}
                className="h-full w-full object-cover transition-transform"
              />
            </div>
            <div>
              <label htmlFor="crop-zoom" className="mb-1 block text-[13px] font-semibold">
                Zoom ({cropZoom.toFixed(1)}x)
              </label>
              <input
                id="crop-zoom"
                type="range"
                min={1}
                max={2.4}
                step={0.1}
                value={cropZoom}
                onChange={(e) => setCropZoom(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div className="flex justify-end gap-2">
              <GradientButton variant="outline" type="button" onClick={() => setCropSrc(null)}>
                Cancel
              </GradientButton>
              <GradientButton type="button" onClick={applyCroppedPhoto}>
                Apply Photo
              </GradientButton>
            </div>
          </div>
        )}
      </Modal>
    </MotionStack>
  );
};
