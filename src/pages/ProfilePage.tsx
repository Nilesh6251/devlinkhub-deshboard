import React, { useEffect, useRef, useState } from 'react';
import * as Switch from '@radix-ui/react-switch';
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
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/ui/PageHeader';
import { GradientButton } from '@/components/ui/GradientButton';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { StatusChip } from '@/components/ui/StatusChip';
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
    .refine(
      (v) => !v || v.startsWith('http://') || v.startsWith('https://'),
      'Must start with https://'
    )
    .optional(),
  linkedinUrl: z
    .string()
    .trim()
    .refine(
      (v) => !v || v.startsWith('http://') || v.startsWith('https://'),
      'Must start with https://'
    )
    .optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const ProfilePage: React.FC = () => {
  const organizer = useAppStore((s) => s.organizer);
  const updateOrganizer = useAppStore((s) => s.updateOrganizer);
  const reduceAnimations = useAppStore((s) => s.reduceAnimations);
  const setReduceAnimations = useAppStore((s) => s.setReduceAnimations);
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
    <MotionStack className="space-y-5">
      <PageHeader
        title="My Profile"
        subtitle="Manage your public developer and organizer identity, avatar, technical skills, and social links."
        action={
          savedAt ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved {savedAt}
            </span>
          ) : undefined
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Photo & Identity Card */}
        <MotionCard interactive={false} className="saas-card space-y-5 p-6 lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <Avatar name={organizer.name} src={organizer.avatarUrl} size="xl" />
            <h2 className="mt-4 text-[17px] font-semibold text-[var(--text-primary)]">
              {organizer.name}
            </h2>
            <p className="text-[13px] text-[var(--text-muted)]">{organizer.email}</p>
            <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
              <StatusChip label={organizer.role} tone="brand" dot={false} />
              <StatusChip label={organizer.level} tone="neutral" dot={false} />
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
                <Camera className="h-3.5 w-3.5" />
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
                  className="w-full text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Photo
                </GradientButton>
              )}
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <label className="mb-2 block text-[12.5px] font-semibold text-[var(--text-primary)]">
              Skills Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/20 bg-[var(--accent-soft)] px-2.5 py-1 text-[12px] font-medium text-[var(--accent-primary)]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="rounded p-0.5 transition hover:bg-indigo-500/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Input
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
                className="h-9 flex-1"
              />
              <GradientButton type="button" size="sm" onClick={addSkill} aria-label="Add skill">
                <Plus className="h-3.5 w-3.5" />
              </GradientButton>
            </div>
          </div>
        </MotionCard>

        {/* Details Form */}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="saas-card space-y-5 p-6 lg:col-span-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                Full Name
              </label>
              <Input id="prof-name" {...form.register('name')} />
              {form.formState.errors.name && (
                <p className="mt-1 text-[12px] text-[var(--danger)]">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                Email Address
              </label>
              <Input id="prof-email" type="email" {...form.register('email')} />
              {form.formState.errors.email && (
                <p className="mt-1 text-[12px] text-[var(--danger)]">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-city"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                City / Location
              </label>
              <Input id="prof-city" {...form.register('city')} />
              {form.formState.errors.city && (
                <p className="mt-1 text-[12px] text-[var(--danger)]">
                  {form.formState.errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-college"
                className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                College / Organization
              </label>
              <Input id="prof-college" {...form.register('college')} placeholder="e.g. IIIT Hyderabad" />
            </div>
          </div>

          <div>
            <label
              htmlFor="prof-bio"
              className="mb-1.5 block text-[12.5px] font-medium text-[var(--text-primary)]"
            >
              Bio
            </label>
            <Textarea
              id="prof-bio"
              rows={3}
              {...form.register('bio')}
              placeholder="Tell developers and co-organizers what you build..."
            />
            {form.formState.errors.bio && (
              <p className="mt-1 text-[12px] text-[var(--danger)]">
                {form.formState.errors.bio.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-github"
                className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                <Github className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                GitHub URL
              </label>
              <Input
                id="prof-github"
                {...form.register('githubUrl')}
                placeholder="https://github.com/username"
              />
              {form.formState.errors.githubUrl && (
                <p className="mt-1 text-[12px] text-[var(--danger)]">
                  {form.formState.errors.githubUrl.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-linkedin"
                className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                <Linkedin className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                LinkedIn URL
              </label>
              <Input
                id="prof-linkedin"
                {...form.register('linkedinUrl')}
                placeholder="https://linkedin.com/in/username"
              />
              {form.formState.errors.linkedinUrl && (
                <p className="mt-1 text-[12px] text-[var(--danger)]">
                  {form.formState.errors.linkedinUrl.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <span className="flex items-center gap-1.5 text-[12.5px] text-[var(--text-muted)]">
              <Globe className="h-3.5 w-3.5" />
              Saved automatically in your local workspace store
            </span>
            <GradientButton type="submit" loading={saving}>
              <Save className="h-3.5 w-3.5" />
              Save Profile
            </GradientButton>
          </div>
        </form>
      </div>

      {/* Accessibility Preferences */}
      <MotionCard interactive={false} className="saas-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--accent-primary)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">
                Reduce animations
              </h3>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[var(--text-muted)]">
                Collapse zoom and slide transitions into subtle opacity fades across the dashboard.
              </p>
            </div>
          </div>
          <Switch.Root
            aria-label="Reduce animations"
            checked={reduceAnimations}
            onCheckedChange={(chk) => {
              setReduceAnimations(chk);
              toast.success(chk ? 'Reduced animations enabled' : 'Full motion transitions enabled');
            }}
            className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-[var(--border-strong)] transition-colors data-[state=checked]:bg-[var(--accent-primary)]"
          >
            <Switch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
          </Switch.Root>
        </div>
      </MotionCard>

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
            <div className="mx-auto h-48 w-48 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)]">
              <img
                src={cropSrc}
                alt="Crop preview"
                style={{ transform: `scale(${cropZoom})` }}
                className="h-full w-full object-cover transition-transform"
              />
            </div>
            <div>
              <label htmlFor="crop-zoom" className="mb-1 block text-[12.5px] font-medium">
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
                className="w-full accent-[var(--accent-primary)]"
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
