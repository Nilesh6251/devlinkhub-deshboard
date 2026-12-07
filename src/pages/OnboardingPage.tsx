import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Rocket } from 'lucide-react';
import { toast } from 'sonner';
import { DevLinkLogo } from '@/components/ui/DevLinkLogo';
import { GradientButton } from '@/components/ui/GradientButton';
import { Input, Select } from '@/components/ui/Input';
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F7F9] p-4 text-slate-900 sm:p-8">
      <div className="mb-7">
        <DevLinkLogo surface="light-wordmark" sizeClass="h-10" />
      </div>

      <MotionPage className="w-full max-w-lg">
        <MotionStack>
          <MotionCard interactive={false}>
            <form
              onSubmit={handleFinish}
              className="w-full space-y-5 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-saas sm:p-8"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Rocket className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-[20px] font-semibold tracking-tight text-slate-900">
                    Set up your organizer workspace
                  </h1>
                  <p className="text-[13px] text-slate-600">
                    Takes 30 seconds · customizable anytime
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-slate-800">
                  Organization Name
                </label>
                <Input
                  required
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="bg-white text-slate-900 border-slate-200"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-medium text-slate-800">
                  Your Role
                </label>
                <Select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="bg-white text-slate-900 border-slate-200"
                >
                  <option>Lead Organizer</option>
                  <option>Developer Relations</option>
                  <option>Program Manager</option>
                  <option>Student Chapter Head</option>
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-slate-800">
                    Event Format
                  </label>
                  <Select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="bg-white text-slate-900 border-slate-200"
                  >
                    <option>National Hybrid Hackathon</option>
                    <option>Online Build Sprint</option>
                    <option>Campus Ideathon</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-slate-800">
                    Expected Scale
                  </label>
                  <Select
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="bg-white text-slate-900 border-slate-200"
                  >
                    <option>Up to 500 builders</option>
                    <option>500 – 2,000 builders</option>
                    <option>2,000+ builders</option>
                  </Select>
                </div>
              </div>

              <GradientButton type="submit" size="lg" className="w-full">
                Launch Dashboard &amp; Tour
                <ArrowRight className="h-4 w-4" />
              </GradientButton>
            </form>
          </MotionCard>
        </MotionStack>
      </MotionPage>
    </div>
  );
};
