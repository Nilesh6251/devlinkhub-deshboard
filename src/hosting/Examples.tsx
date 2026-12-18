import { lazy } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { MotionProvider } from '@/components/motion';
const samples = {
  mentors: lazy(() =>
    import('@/pages/MentorManagementPage').then((m) => ({ default: m.MentorManagementPage }))
  ),
  evaluators: lazy(() =>
    import('@/pages/EvaluatorManagementPage').then((m) => ({ default: m.EvaluatorManagementPage }))
  ),
  timeline: lazy(() => import('@/pages/TimelinePage').then((m) => ({ default: m.TimelinePage }))),
  'action-center': lazy(() =>
    import('@/pages/ActionCenterPage').then((m) => ({ default: m.ActionCenterPage }))
  ),
  pulse: lazy(() => import('@/pages/BuildPulsePage').then((m) => ({ default: m.BuildPulsePage }))),
  'demo-day': lazy(() => import('@/pages/DemoDayPage').then((m) => ({ default: m.DemoDayPage }))),
  communications: lazy(() =>
    import('@/pages/CommunicationsPage').then((m) => ({ default: m.CommunicationsPage }))
  ),
  report: lazy(() =>
    import('@/pages/EventReportPage').then((m) => ({ default: m.EventReportPage }))
  ),
  analytics: lazy(() =>
    import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
  ),
};
export default function Examples() {
  const { tool } = useParams();
  if (!tool || !Object.prototype.hasOwnProperty.call(samples, tool))
    return <Navigate to="/app/help" replace />;
  const Sample = samples[tool as keyof typeof samples];
  return (
    <>
      <p>
        Example with separate sample data ·{' '}
        <Link to="/app/help" className="text-link">
          Back to help
        </Link>
      </p>
      <MotionProvider>
        <Sample />
      </MotionProvider>
    </>
  );
}
