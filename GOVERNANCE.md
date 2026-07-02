# AI Sales Assistant — Core Specifications & Prompt Matrix

## Project Overview
AI Sales Assistant is a high-performance, multi-tenant B2B conversion engine designed to automate inbound leads for high-value niches (Clinics, Real Estate, Insurance, Law Firms, and Auto Dealerships). The application captures leads via a bilingual web form, evaluates buying intent via a server-side AI scoring engine, auto-allocates calendar interview blocks, and updates an interactive operations dashboard.

## Internationalization (i18n) Architecture
- The entire system must natively support **English (EN)** and **Spanish (ES)**.
- Store all translation keys inside a structured dictionary file at `utils/languages.ts`.
- The frontend must toggle the layout instantly using a reactive state provider without causing hydration drops or layout shifts.

## Core Technical Requirements
1. **Database Layer:** Prisma ORM connected to Neon PostgreSQL. Schema must isolate `Lead` metadata, numerical `leadScore`, text `intentAnalysis`, lifecycle `status`, and `scheduledDate`.
2. **AI Pipelines:** Isolate agent prompts based on the selected niche. The LLM must return a strict, clean JSON schema containing numerical scoring metrics.
3. **Responsive UI Layer:** Premium light-mode-default SaaS look (white background, slate surfaces/borders, `#2563EB` blue primary). Dark mode is an equally designed alternative — elegant blacks/dark grays — available via the header toggle, not the default.
4. **UI Architecture:** Responsive 2-column layout. Left column holds the dynamic multi-segment multi-language intake form. Right column acts as a sticky telemetry monitor tracking multi-agent streaming logs and the final video/calendar rendering hook.

### Color Palette
| Token | Hex | Usage |
| --- | --- | --- |
| Primary | `#2563EB` (blue-600) | Buttons, links, active nav, focus rings, brand icons |
| Success | `#10B981` (emerald-500) | Confirmations, appointment scheduled, saved states |
| Warning | `#F59E0B` (amber-500) | Hot lead flags, caution states |
| Danger | `#EF4444` (red-500) | Errors, destructive actions |
| Background | `#FFFFFF` | Light-mode page background |
| Surface | `#F8FAFC` (slate-50) | Light-mode card/section fill |
| Border | `#E2E8F0` (slate-200) | Light-mode borders |
| Text | `#0F172A` (slate-900) | Primary text |
| Muted Text | `#64748B` (slate-500) | Secondary text |
| Dark Background | `#0F172A` (slate-900) | Dark-mode page background |
| Dark Surface | `#111827`/slate-900/40 | Dark-mode card/section fill |

Primary (blue) is reserved for interactive/brand elements; success green is reserved for genuine confirmation states — the two must not be conflated.

## Target Execution Verifications
- Compilation Command: `npm run build`
- Before marking any script deployment as ready, the internal test runner must invoke the server API route directly using simulated raw payloads, confirming a Code 0 execution status and validating relational database synchronization hooks.
