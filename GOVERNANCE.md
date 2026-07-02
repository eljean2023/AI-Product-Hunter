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
3. **Responsive UI Layer:** Corporate Steel Slate background with Cyber Emerald active buttons (`border-emerald-500/30 bg-slate-900/60`).
4. **UI Architecture:** Responsive 2-column layout. Left column holds the dynamic multi-segment multi-language intake form. Right column acts as a sticky telemetry monitor tracking multi-agent streaming logs and the final video/calendar rendering hook.

## Target Execution Verifications
- Compilation Command: `npm run build`
- Before marking any script deployment as ready, the internal test runner must invoke the server API route directly using simulated raw payloads, confirming a Code 0 execution status and validating relational database synchronization hooks.
