# DevLinkHub QA & Functionality Audit Checklist

Last verified: 2026-12-05

## 1. Billing & Pricing Removal
- [x] **Billing page & route removed**: `src/pages/BillingPage.tsx` deleted; `/app/billing` route removed from `src/App.tsx` (`pass`)
- [x] **Sidebar & Command Palette cleaned**: Billing link and icon removed from `Sidebar.tsx`, `CommandPalette.tsx`, `TopNavbar.tsx`, and `DashboardLayout.tsx` (`pass`)
- [x] **Landing page pricing removed**: `Pricing` nav link and footer link removed; zero pricing/billing CTAs (`pass`)
- [x] **Billing mock data & types removed**: `InvoiceRecord` and `seededInvoices` removed from `types/index.ts`, `seed.ts`, and `mockApi.ts`; email quota renamed to neutral `Sending Limit` (`pass`)
- [x] **Locked feature copy neutralized**: `LockedPage.tsx` and `Sidebar.tsx` updated from Enterprise/Pro upgrade prompts to neutral admin/coming-soon labels (`pass`)

## 2. Profile Menu, Auth Guard & Account Pages
- [x] **Desktop profile menu (Radix Portal)**: Clicking/activating avatar opens dropdown in Portal (`z-50`, `side="bottom"`, `align="end"`, `sideOffset={8}`), closes on outside click / `Esc` / selection, and returns focus to trigger (`pass`)
- [x] **Mobile profile menu (Vaul Drawer)**: Viewport `< 768px` opens accessible bottom sheet drawer with zero trigger interference (`pass`)
- [x] **Profile header & items**: Displays avatar, full name, email, role badge; includes `My Profile`, `Account Settings`, `Notifications`, `Keyboard Shortcuts`, `Switch Initiative`, `Help & Support`, `Theme` (`Light`/`Dark`/`System`), `Language` (`EN`/`HI`), and red `Log out` confirmation modal (`pass`)
- [x] **`/app/profile` (`/profile`)**: Full form (`react-hook-form` + `zod`), photo upload with square crop & zoom preview, skills tag editor, GitHub/LinkedIn links, Zustand + `localStorage` persistence (`pass`)
- [x] **`/app/settings` (`/settings`)**: Working `Account`, `Security` (change password + 2FA switch), `Notifications` preferences, `Integrations`, and `API Keys` (rotate/copy + webhook test) tabs persisted via Zustand (`pass`)
- [x] **Logout & protected route redirect**: Logging out clears `isAuthenticated`, redirects to `/login`; navigating directly to `/app/*` while logged out redirects to `/login` and returns to intended route after login (`pass`)

## 3. Login Page (`/login`) Polish & Auth Flow
- [x] **Google & GitHub SVG icon sizing**: Explicit `width={20} height={20}` and `h-5 w-5 shrink-0 flex-none`; verified `20x20px` bounding box at `360`, `768`, `1280`, and `1920` viewports with zero horizontal overflow (`pass`)
- [x] **Form UX & validation**: Empty default credentials, desktop-only email autofocus, whitespace trim + valid check icon on blur, password eye toggle (`aria-label`), Caps Lock warning chip, inline `#DC2626` `aria-invalid`/`aria-describedby` errors, custom `18px` Keep me signed in checkbox (`pass`)
- [x] **Submit & demo actions**: Brand gradient `"Log in"` button triggers inline validation errors + shake animation on empty/invalid submit; loading spinner state; `"Use demo account"` ghost button signs in cleanly (`pass`)
- [x] **Logo & dark panel**: `48px` `/logo-dark.png` left header with `40px` padding; `52px` `/logo-on-dark.png` with bright `#7FB2FF -> #00B4FF` tagline on right navy panel; config-driven hackathon progress bar, subtle float cards (`prefers-reduced-motion` safe), 3-item bottom trust row (`pass`)

## 4. Global Shell & Routing
- [x] **Sidebar navigation**: Every item navigates cleanly (`Dashboard`, `Analytics`, `Live Activity`, `Timeline`, `Data Center`, `Action Center`, `Teams`, `AI Evaluation`, `Evaluators`, `Mentors`, `Communications`, `Certificates`, `Event Report`, `Moderators`, `Settings`, `Guides`); collapse/expand persists (`pass`)
- [x] **Initiative switcher**: Switching initiatives dynamically scales KPIs, funnel steps, and charts in `mockApi.getAnalytics` and `Breadcrumbs` (`pass`)
- [x] **Top bar & shortcuts**: `Ctrl+K` / `/` opens Command Palette, `Enter` navigates, `Esc` closes; `Create` dropdown, `AI Copilot` (`Ctrl+J`), `Help` modal (`?`), Notification bell with tab filters and Mark all read (`pass`)
- [x] **Breadcrumbs, 404 & Error Boundaries**: Global and route-level `ErrorBoundary` fallbacks plus `NotFoundPage` verified for unknown routes (`pass`)

## 5. Data Tables, Forms, Analytics & Other Pages
- [x] **Data Center, Teams, Action Center, Evaluators, Campaign log**: Search, filters, column sorting, pagination, bulk actions, detail drawers, CSV/XLSX downloads, and copy buttons (`pass`)
- [x] **Timeline, Modals & Builders**: Drag-reorder modules, custom field form builder, Tiptap rich editor, Add Mentor / Add Evaluator / New Bucket / New Campaign optimistic updates with undo toasts (`pass`)
- [x] **Analytics & Live Activity**: Presets, compare toggle, Recharts tooltips, India map hover/select/reset, live stream pause/resume, Certificates QR export, Event Report print/PDF & CSV (`pass`)
- [x] **Quality Gates**: `npm run lint` (`0` warnings/errors), `npx tsc --noEmit`, `npm run build`, and Playwright `npm run test:e2e` (`3 passed`) (`pass`)
