import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Rocket } from 'lucide-react';
import { toast } from 'sonner';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { GradientButton } from '@/components/ui/GradientButton';
import { MotionCard, MotionPage, MotionStack } from '@/components/motion';
import { useAppStore } from '@/store/useAppStore';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const setWorkspaceOrgName = useAppStore((s) => s.setWorkspaceOrgName);
  const setTourOpen = useAppStore((s) => s.setTourOpen);

  const [orgName, setOrgName] = useState('DevLinkHub Campus Chapter');
  const [role, setRole] = useState('Lead Organizer');
  const [eventType, setEventType] = useState('National Hybrid Hackathon');
  const [teamSize, setTeamSize] = useState('500 – 2,000 builders');

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    setWorkspaceOrgName(orgName);
    setTourOpen(true);
    toast.success('Workspace ready!');
    navigate('/app');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAFAFA] p-4 sm:p-8">
      <div className="mb-8">
        <DevLinkLogo surface="pill" />
      </div>

      <MotionPage className="w-full max-w-lg">
        <MotionStack>
          <MotionCard>
            <form onSubmit={handleFinish} className="saas-card w-full space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#0A0A0A]">
            <Rocket className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-[#0A0A0A]">
              Set up your organizer workspace
            </h1>
            <p className="text-sm text-[#3F3F46]">Takes 30 seconds · customizable anytime</p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[13px] font-semibold">Organization Name</label>
          <input
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-[13px] font-semibold">Your Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 text-sm"
          >
            <option>Lead Organizer</option>
            <option>Developer Relations</option>
            <option>Program Manager</option>
            <option>Student Chapter Head</option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Event Format</label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-sm"
            >
              <option>National Hybrid Hackathon</option>
              <option>Online Build Sprint</option>
              <option>Campus Ideathon</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Expected Scale</label>
            <select
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-sm"
            >
              <option>Up to 500 builders</option>
              <option>500 – 2,000 builders</option>
              <option>2,000+ builders</option>
            </select>
          </div>
        </div>

        <GradientButton type="submit" size="lg" className="w-full">
          Launch Dashboard & Tour
          <ArrowRight className="h-4 w-4" />
        </GradientButton>
            </form>
          </MotionCard>
        </MotionStack>
      </MotionPage>
    </div>
  );
};
