# DevLinkHub Motion Coverage

Central motion specification: `/src/lib/motion.ts` (`LazyMotion` + `domMax` + `m`), route ordering: `/src/lib/navOrder.ts`, primitives: `/src/components/motion/*`.

- **Timing & Easing**: Fast `0.15s`, Base `0.25s`, Slow `0.4s`, enter `[0.22, 1, 0.36, 1]`, exit `[0.4, 0, 1, 1]`, Drawer spring `{ stiffness: 320, damping: 32 }`.
- **GPU-Only Rule**: All motion primitives animate exclusively `transform` (`x`, `y`, `scale`) and `opacity`.
- **Accessibility**: `useMotionPrefs()` collapses every variant and transition when OS `prefers-reduced-motion: reduce`, low-end hardware heuristic, or Settings > Appearance > `Reduce animations` is enabled (`data-reduced-motion="true"`).

## Route & Page Coverage

| Page / Area | File | Transitions & Primitives Used | Status |
| --- | --- | --- | --- |
| App Shell & Route Outlet | `src/components/layout/DashboardLayout.tsx` | Direction-aware `AnimatePresence` + `MotionPage`, `TopProgressBar` | Done |
| Sidebar Navigation | `src/components/layout/Sidebar.tsx` | `layoutId="sidebar-active-pill"`, `m.aside` animated collapse width, `MotionDrawer` mobile drawer | Done |
| Top Navbar & Menus | `src/components/layout/TopNavbar.tsx` | `m.header` slide-down, `MotionDropdown`, `zoomPop` badge, `layoutId` notif tabs, Vaul bottom sheet | Done |
| Command Palette | `src/components/layout/CommandPalette.tsx` | `MotionDialog` (`origin="top"`), `MotionBackdrop`, staggered result rows | Done |
| AI Copilot Drawer | `src/components/layout/CopilotPanel.tsx` | `copilotPanelVariants`, `slideUp` messages | Done |
| Organizer Dashboard | `src/pages/OrganizerDashboardPage.tsx` | `MotionStack`, `MotionCard`, `MotionList`/`MotionListItem`, `MotionTabs` (`layoutId="org-dash-tab-pill"`) | Done |
| Analytics | `src/pages/AnalyticsPage.tsx` | `MotionStack`, `MotionList`, `FunnelChart` `scaleX`, `HeatmapGrid` stagger, `IndiaStateMap` fade, Recharts 600ms | Done |
| Live Activity | `src/pages/LiveActivityPage.tsx` | `MotionStack`, `AnimatePresence` top stream insertion, `MotionCard` | Done |
| Timeline Management | `src/pages/TimelinePage.tsx` | `MotionStack`, lazy `TiptapEditor`, `@dnd-kit` sortable reorder | Done |
| Data Center | `src/pages/DataCenterPage.tsx` | `MotionStack`, `MotionDropdown`, `slideUp` bulk bar, CSS staggered `DataTable` rows | Done |
| Action Center | `src/pages/ActionCenterPage.tsx` | `MotionStack`, `MotionCard`, Kanban drag lift (`scale: 1.03` spring) | Done |
| Team Directory | `src/pages/TeamDirectoryPage.tsx` | `MotionStack`, `MotionTabs`, `MotionList`, `MotionCard`, `Drawer` | Done |
| Evaluator Management | `src/pages/EvaluatorManagementPage.tsx` | `MotionStack`, `MotionTabs`, `MotionList`, `MotionCard`, `Modal` | Done |
| Mentor Management | `src/pages/MentorManagementPage.tsx` | `MotionStack`, `MotionTabs`, `MotionList`, `MotionCard`, `Modal` | Done |
| Communications | `src/pages/CommunicationsPage.tsx` | `MotionStack`, `MotionList`, lazy `TiptapEditor`, `Modal`, `Drawer` | Done |
| Certificates | `src/pages/CertificatesPage.tsx` | `MotionStack`, `MotionCard` | Done |
| Event Report | `src/pages/EventReportPage.tsx` | `MotionStack`, `MotionCard` | Done |
| Profile | `src/pages/ProfilePage.tsx` | `MotionStack`, `MotionCard`, `Modal` | Done |
| Workspace Settings | `src/pages/WorkspaceSettingsPage.tsx` | `MotionStack`, `MotionTabs`, `Reduce animations` toggle, `Modal` | Done |
| Access-Gated Pages | `src/pages/LockedPage.tsx` | `MotionStack`, `MotionCard` | Done |
| Onboarding Wizard | `src/pages/OnboardingPage.tsx` | `MotionCard` | Done |
| Auth Pages | `src/pages/AuthPages.tsx` | `m.div` error shake, micro-hover/press states | Done |
| Legal Pages | `src/pages/LegalPages.tsx` | `MotionStack` | Done |
| Branded 404 | `src/pages/NotFoundPage.tsx` | `MotionCard` | Done |
| Motion Playground (Dev) | `src/pages/MotionPlaygroundPage.tsx` | `/dev/motion` live variant & speed verification | Done |

## Shared UI & Overlay Wrappers

| Component | File | Motion Behavior | Status |
| --- | --- | --- | --- |
| `Modal` / `ConfirmDialog` | `src/components/ui/Modal.tsx` | `MotionBackdrop` + `MotionDialog` zoom (`0.94 -> 1`) | Done |
| `Drawer` | `src/components/ui/Drawer.tsx` | `MotionBackdrop` + `MotionDrawer` spring slide (`stiffness: 320, damping: 32`) | Done |
| `DateRangePicker` | `src/components/ui/DateRangePicker.tsx` | `AnimatePresence` + `MotionPopover` | Done |
| `TooltipText` | `src/components/shared/TooltipText.tsx` | `MotionTooltip` (`--radix-tooltip-content-transform-origin`) | Done |
| `StatCard` / `ChartCard` | `src/components/ui/StatCard.tsx`, `ChartCard.tsx` | `React.memo` + `MotionCard` | Done |
| `GradientButton` | `src/components/ui/GradientButton.tsx` | `m.button` hover (`1.015`) / tap (`0.985`) | Done |
| `PageHeader` / `EmptyState` | `src/components/ui/PageHeader.tsx`, `EmptyState.tsx` | Slide-down header, `scaleIn` + `zoomPop` empty icon | Done |
