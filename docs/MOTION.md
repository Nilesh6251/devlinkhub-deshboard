# DevLinkHub Motion System

Central motion specification for the DevLinkHub Organizer Dashboard (`/app/*`).

## Tokens (`src/lib/motion.ts`)

- **Durations**: `instant` `0.12s` (hover/press), `quick` `0.22s` (menus, tabs, overlays), `smooth` `0.45s` (page & section entrances).
- **Easings**: Enter `[0.22, 1, 0.36, 1]` (ease-out-expo), Exit `[0.4, 0, 1, 1]`.
- **Spring**: `{ stiffness: 380, damping: 34 }` for `layoutId` pills, drawers, and drag gestures.
- **Core Variants**: `pageVariants`, `groupVariants` (`staggerChildren: 0.07`), `blurItem`, `cardShell`, `cardContent` (`delay: 0.12`), `popVariants`, `drawerVariants`, `listItem`, `tabPanel`.
- **Cleanup Rule**: Every blur-animated element clears `filter = 'none'` and `willChange = 'auto'` via `clearFilterOnComplete` in `onAnimationComplete` so text remains sharp and `sticky` / `fixed` descendants work properly.
- **Reduced Motion**: `useMotionPrefs()` checks `prefers-reduced-motion: reduce` and Settings > Appearance > `Reduce animations` (`useAppStore.reduceAnimations`), collapsing all variants to a `100ms` opacity fade (`REDUCED_FADE_VARIANTS`).

## Component & Page Mapping

| Area / Component | File | Motion Behavior | Status |
| --- | --- | --- | --- |
| Route Outlet | `src/components/AnimatedOutlet.tsx` | `useOutlet()` + `AnimatePresence mode="wait"`, direction/detail-aware `pageVariants`, `TopProgressBar`, document title & H1 focus | Done |
| Page Wrapper | `src/components/motion/MotionPage.tsx` | Standalone `pageVariants` blur-to-sharp + filter cleanup | Done |
| Section & Item Primitives | `src/components/motion/MotionSection.tsx` | `MotionStack` (70ms stagger), `MotionItem` (`blurItem`, max 8), `MotionCard` (two-phase shell→content + rAF spotlight), `MotionTitle` (word-by-word 40ms) | Done |
| Numbers | `src/components/motion/MotionNumber.tsx` | 900ms cubic ease-out `tabular-nums` counter with delta pop trigger | Done |
| Lists & Tabs | `src/components/motion/MotionList.tsx`, `MotionTabs.tsx` | Capped 8-item stagger + `layoutId` pill + 16px directional `tabPanel` | Done |
| Overlays & Drawers | `src/components/motion/MotionOverlays.tsx`, `MotionDrawer.tsx` | `popVariants` blur-fade (`0.22s`), `drawerVariants` spring slide + content blur-in, drag-to-dismiss | Done |
| Shell (Sidebar & Navbar) | `src/components/layout/Sidebar.tsx`, `TopNavbar.tsx` | `layoutId="sidebar-active"` spring pill, icon nudge, `ThemeToggle` morph, unread badge pop | Done |
| Command Palette & Copilot | `src/components/layout/CommandPalette.tsx`, `src/components/shared/CopilotPanel.tsx` | `layoutId="cmd-active-row"`, 20ms result stagger, bottom-right Copilot rise + typing pulse | Done |
| All 20 Pages | `src/pages/*.tsx` | Wrapped in `MotionStack`, `MotionTitle` / `PageHeader`, `MotionCard`, `MotionItem` | Done |

## Adding Motion to a New Page

1. Wrap the page root in `<MotionStack className="space-y-6">`.
2. Use `<PageHeader title="..." subtitle="..." />` (uses `<MotionTitle>` + `<MotionItem>` automatically).
3. Wrap summary cards and chart panels in `<MotionCard>` (or `<StatCard>` / `<ChartCard>`).
4. Wrap toolbars and tables/lists in `<MotionItem>` or `<MotionList>` / `<MotionListItem index={idx}>`.
5. Run `npm run motion:audit` to confirm compliance.
