// Standalone assertion script (no test runner in this project) — run with `npx tsx lib/leads/scoring.test.ts`.
//
// 100+ realistic sales-inquiry messages with expected classification outcomes for the lead
// scoring engine. Assertions target score bands / classification codes rather than exact
// integer scores, since the engine is a weighted, combinable rule table (exact totals are an
// implementation detail; consistent classification is the actual product requirement).
import assert from "node:assert/strict";
import { LeadStatus } from "../../generated/prisma/client";
import {
  calculateLeadScore,
  deriveLeadStatus,
  deriveAiAnalysis,
  type ClientIntentCode,
  type RecommendedActionCode,
} from "./scoring";

interface Case {
  name: string;
  nicho?: string;
  message: string;
  expectStatus?: LeadStatus;
  minScore?: number;
  maxScore?: number;
  expectIntent?: ClientIntentCode;
  expectIntentOneOf?: ClientIntentCode[];
  expectAction?: RecommendedActionCode;
  minConfidence?: number;
  maxConfidence?: number;
}

const cases: Case[] = [
  // --- Flagship bug-report example: must land HOT, READY_TO_BUY, CONTACT_IMMEDIATELY, high confidence ---
  {
    name: "flagship: ready to purchase today + demo + budget approval + this week",
    message:
      "Hi, I'm ready to purchase your solution today. Can we schedule a demo as soon as possible? I have budget approval and want to get started this week.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 95,
    expectIntent: "READY_TO_BUY",
    expectAction: "CONTACT_IMMEDIATELY",
    minConfidence: 0.7,
  },

  // --- Ready-to-buy + urgency + budget combos (HOT) ---
  {
    name: "ready to buy + need this now + budget approved",
    message: "We're ready to buy and need this now, budget approved on our end.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntent: "READY_TO_BUY",
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "ready to sign + urgent + budget confirmed",
    message: "Our team is ready to sign and this is urgent — budget confirmed yesterday.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "ready to move forward + asap + budget is approved",
    message: "Budget is approved and we're ready to move forward asap, can someone call us?",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "ready to purchase + immediately + budget secured",
    message: "We have budget secured and are ready to purchase immediately.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntent: "READY_TO_BUY",
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "buy today + schedule a demo",
    message: "We'd love to buy today if possible — can you also schedule a demo for our ops team first thing?",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 85,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "sign the contract today + legal review done",
    message: "Legal has approved everything, we want to sign the contract today.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
  },
  {
    name: "purchase now + this week + decision maker",
    message: "I'm the decision maker here and we want to purchase now, ideally closing this week.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
    expectIntentOneOf: ["READY_TO_BUY", "DECISION_MAKER"],
    expectAction: "CONTACT_IMMEDIATELY",
  },

  // --- Procurement / paperwork stage (HOT-ish, PURCHASING) ---
  {
    name: "send the contract + budget approved",
    message: "Please send the contract over, our budget has been approved on our side.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 85,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase order + procurement approved",
    message: "Procurement has approved this and we're ready to issue a PO.",
    expectStatus: LeadStatus.CALIFICADO,
    minScore: 65,
    expectIntent: "PURCHASING",
  },
  {
    name: "send the invoice + pricing approved",
    message: "Pricing has been approved internally, please send the invoice so we can pay.",
    minScore: 80,
    expectIntent: "PURCHASING",
  },
  {
    name: "legal review + send the msa",
    message: "We're in legal review right now — can you send the MSA so it's ready once they sign off?",
    minScore: 65,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement + decision authority",
    message: "As the decision maker, I can confirm procurement has approved this purchase.",
    minScore: 80,
    expectIntentOneOf: ["PURCHASING", "DECISION_MAKER"],
  },

  // --- Budget approved without full ready-to-buy language (still strong, PRICE_EVALUATION-ish) ---
  {
    name: "budget approved alone",
    message: "Just letting you know our budget got approved this morning.",
    minScore: 95,
    maxScore: 100,
  },
  {
    name: "budget allocated + pricing question",
    message: "We've allocated budget for this project — what's the pricing for the enterprise plan?",
    minScore: 60,
  },
  {
    name: "cfo approved + want a quote",
    message: "Our CFO approved this initiative, can you send me a quote?",
    minScore: 60,
  },
  {
    name: "green light + interested",
    message: "We got the green light from leadership and are interested in your platform.",
    minScore: 55,
  },

  // --- Decision-maker signals ---
  {
    name: "decision maker + comparing options",
    message: "I'm the decision maker on this and we're comparing a few vendors right now.",
    expectIntentOneOf: ["DECISION_MAKER", "COMPARING_OPTIONS"],
  },
  {
    name: "ceo + pricing",
    message: "I'm the CEO here, what's the pricing for a team of 50?",
    expectIntentOneOf: ["DECISION_MAKER", "PRICE_EVALUATION"],
  },
  {
    name: "full authority + ready to proceed",
    message: "I have full authority to sign and we want to proceed as soon as possible.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 85,
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "director + evaluating vendors",
    message: "I'm the director overseeing this purchase and we're evaluating vendors this quarter.",
    expectIntentOneOf: ["DECISION_MAKER", "COMPARING_OPTIONS"],
  },

  // --- Demo requests without stronger buying language (PRICE_EVALUATION / mid-funnel) ---
  {
    name: "schedule a demo alone",
    message: "Could we schedule a demo sometime next week?",
    minScore: 75,
    maxScore: 85,
  },
  {
    name: "book a demo + curious",
    message: "I'm curious about your product, can we book a demo?",
    minScore: 75,
    maxScore: 90,
  },
  {
    name: "product tour request",
    message: "Would it be possible to get a product tour for our team?",
    minScore: 75,
    maxScore: 85,
  },
  {
    name: "free trial request",
    message: "Can we get access to a free trial before deciding anything?",
    minScore: 75,
    maxScore: 85,
  },
  {
    name: "live demo + pricing",
    message: "We'd like a live demo and to understand your pricing structure.",
    minScore: 85,
  },

  // --- Pricing-only inquiries (early-mid funnel) ---
  {
    name: "how much does it cost",
    message: "Hi there, how much does it cost to use your platform for a small team?",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "pricing list request",
    message: "Do you have a pricing list you could share with me?",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "ballpark figure",
    message: "No commitment yet, just want a ballpark figure for planning purposes.",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "discount question",
    message: "Is there a discount available for annual billing?",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "quote request only",
    message: "Could you send me a quote when you get a chance?",
    minScore: 65,
    maxScore: 75,
  },

  // --- Comparison / evaluating vendors (early-mid funnel) ---
  {
    name: "comparing vendors",
    message: "We're comparing vendors right now and wanted to see how you stack up.",
    expectIntent: "COMPARING_OPTIONS",
    maxScore: 65,
  },
  {
    name: "shopping around",
    message: "Honestly we're just shopping around at this point, nothing decided.",
    maxScore: 65,
  },
  {
    name: "shortlist mention",
    message: "You're on our shortlist along with two other providers.",
    expectIntent: "COMPARING_OPTIONS",
  },
  {
    name: "what makes you different",
    message: "What makes you different from your competitors?",
    expectIntent: "COMPARING_OPTIONS",
  },
  {
    name: "pricing + comparison combo",
    message: "We're comparing options and pricing is a big factor for us — what do you charge?",
    minScore: 55,
  },

  // --- General interest / early research (low score) ---
  {
    name: "just curious",
    message: "Just curious what your product does, no rush at all.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 60,
  },
  {
    name: "tell me more",
    message: "Saw your ad on LinkedIn, can you tell me more about what you do?",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 60,
  },
  {
    name: "general question",
    message: "I have a general question about how your integrations work.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 60,
  },
  {
    name: "exploring solutions",
    message: "We're exploring solutions in this space, still early days for us.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "no signals at all",
    message: "Hello, my name is Sam and I work at Acme Corp.",
    expectStatus: LeadStatus.PENDIENTE,
    expectIntent: "GENERAL_INQUIRY",
    maxScore: 50,
  },
  {
    name: "no signals, different wording",
    message: "Good afternoon, reaching out from the west coast office.",
    expectIntent: "GENERAL_INQUIRY",
  },
  {
    name: "vague interest",
    message: "This might be interesting for our team, not sure yet.",
    expectStatus: LeadStatus.PENDIENTE,
  },

  // --- Negative / objection-heavy messages (should score low, low confidence, never HOT) ---
  {
    name: "not ready to buy",
    message: "Thanks for reaching out, but we're not ready to buy anything right now.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
    expectAction: "NURTURE_SEQUENCE",
  },
  {
    name: "just browsing",
    message: "Just browsing for now, not looking to make a decision today.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "no budget",
    message: "We don't have budget for this right now, maybe next quarter.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
    maxConfidence: 0.5,
  },
  {
    name: "not interested",
    message: "Please remove me from your list, not interested.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 30,
  },
  {
    name: "on hold",
    message: "This project is on hold indefinitely, we'll circle back later.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "too expensive",
    message: "Honestly this is too expensive for us, we can't afford it right now.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "budget cut",
    message: "Our budget got cut this year so we're pausing this entirely.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "still researching, no rush",
    message: "We're still researching options, no rush on our end at all.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "negated ready-to-buy should not inflate score",
    message: "We are not ready to move forward and not ready to buy at this time.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 30,
    expectIntent: "EARLY_RESEARCH",
  },
  {
    name: "bad timing",
    message: "Bad timing on our end, let's talk again next year maybe.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "not a good fit",
    message: "After reviewing, this doesn't fit our needs, not a good fit for us.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "unsubscribe",
    message: "Please unsubscribe me, stop contacting me.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 30,
  },

  // --- Mixed / realistic ambiguous messages ---
  {
    name: "interested but no budget yet",
    message: "We're interested in your product but don't have budget approved yet, still evaluating vendors.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 65,
  },
  {
    name: "pricing then urgency without commitment",
    message: "What's the pricing? We need an answer today for an internal meeting.",
    maxScore: 85,
  },
  {
    name: "demo plus decision authority, no commitment yet",
    message: "I'm the VP of sales and would like to book a demo for my team next week.",
    expectIntentOneOf: ["DECISION_MAKER", "PRICE_EVALUATION"],
  },
  {
    name: "comparing plus demo",
    message: "We're evaluating vendors and would like to see a live demo before deciding.",
    expectIntentOneOf: ["COMPARING_OPTIONS", "PRICE_EVALUATION"],
  },
  {
    name: "budget approved, still comparing",
    message: "We have budget approved but are still comparing a couple of other vendors.",
    minScore: 55,
  },
  {
    name: "ready to get started but negated later",
    message: "We want to get started, though honestly we are not ready to sign anything yet.",
    maxScore: 60,
  },
  {
    name: "urgency alone without buying language",
    message: "This is urgent, I need someone to call me today about general information.",
    maxScore: 65,
  },
  {
    name: "long rambling early research message",
    message:
      "Hi there, I found your website while researching options for our department. We are just starting to look into solutions like yours and wanted to learn more before anything else.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "purchase today buried in a longer sentence",
    message: "After a long process internally, our team has decided to purchase today and would like next steps.",
    minScore: 70,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
  },
  {
    name: "sign us up",
    message: "Sign us up! We're sold on this and want to move ahead.",
    expectStatus: LeadStatus.CALIFICADO,
    minScore: 70,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "count us in with urgency",
    message: "Count us in, and we need this set up as soon as possible.",
    minScore: 75,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "final decision plus authority",
    message: "This is my call to make, and my final decision is to move forward with you.",
    expectIntentOneOf: ["DECISION_MAKER", "READY_TO_BUY", "PURCHASING"],
    minScore: 60,
  },

  // --- PURCHASE_COMMITMENT: explicit high-value buying signals (expect 95-100 alone) ---
  {
    name: "purchase commitment: ready to sign alone",
    message: "We are ready to sign the contract on our end.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: sign contract alone",
    message: "We're ready to sign contract paperwork this week.",
    minScore: 95,
    maxScore: 100,
  },
  {
    name: "purchase commitment: move forward alone",
    message: "We plan to move forward with your team next month.",
    minScore: 95,
    maxScore: 100,
  },
  {
    name: "purchase commitment: procurement approved alone",
    message: "Procurement approved the deal on their end.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: approved solution alone",
    message: "This is our approved solution for the project.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: start implementation alone",
    message: "We'd like to start implementation next quarter.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: selected your company",
    message: "We selected your company for this project.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: chose your solution",
    message: "After review, we chose your solution over the others.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: want to begin implementation",
    message: "We want to begin implementation next week.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: ready for onboarding",
    message: "We're ready for onboarding whenever your team is.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: purchase approved alone",
    message: "Just confirming that purchase approved on our end.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: approved purchase alone",
    message: "This is an approved purchase from our side.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: approved by procurement alone",
    message: "The deal was approved by procurement this morning.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "purchase commitment: purchasing approved alone",
    message: "Purchasing approved this on their end.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },

  // --- PURCHASE_COMMITMENT: natural-language procurement-approval phrasing (expect 95-100 alone) ---
  {
    name: "procurement approval nl: our procurement team approved the purchase",
    message: "Our procurement team approved the purchase.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: procurement team approved the purchase",
    message: "Procurement team approved the purchase.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: our procurement department approved it",
    message: "Our procurement department approved it.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: procurement has approved the order",
    message: "Procurement has approved the order.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: the purchasing team approved the purchase",
    message: "The purchasing team approved the purchase.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: purchasing department approved the solution",
    message: "Purchasing department approved the solution.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: purchase approval was completed",
    message: "Purchase approval was completed.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },
  {
    name: "procurement approval nl: internal approval is complete",
    message: "Internal approval is complete.",
    minScore: 95,
    maxScore: 100,
    expectIntent: "PURCHASING",
  },

  // --- Calibration regression: bare "approved" in a non-purchase context must NOT be Hot ---
  {
    name: "regression: generic approved in unrelated context is not a purchase signal",
    message: "The design mockups were approved by the team yesterday, just sharing an update.",
    maxScore: 55,
  },

  // --- Commercial-intent phrasing named directly by product requirements ---
  {
    name: "commercial intent: schedule a demo literal",
    message: "Can we schedule a demo for next Tuesday?",
    minScore: 75,
    maxScore: 85,
  },
  {
    name: "commercial intent: request pricing literal",
    message: "I'd like to request pricing for our team.",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "commercial intent: pricing plans literal",
    message: "Can you send over your pricing plans?",
    minScore: 65,
    maxScore: 75,
  },

  // --- Niche base-score sanity checks (unchanged mechanism, still additive with new engine) ---
  {
    name: "clinic niche + ready to buy",
    nicho: "Clinica",
    message: "We're ready to buy and would like to move forward this week.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
  },
  {
    name: "real estate niche + budget approved + urgent",
    nicho: "BienesRaices",
    message: "Budget approved, and we need to close this urgently.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 90,
  },
  {
    name: "insurance niche + general interest only",
    nicho: "Seguros",
    message: "Just curious what plans you offer.",
    maxScore: 70,
  },
  {
    name: "law firm niche + pricing only",
    nicho: "Abogados",
    message: "What are your consultation fees?",
    minScore: 75,
  },
  {
    name: "auto dealership niche + demo request",
    nicho: "Autos",
    message: "Could we schedule a demo drive this week?",
    minScore: 70,
  },
  {
    name: "unknown niche defaults to 40 base",
    nicho: "SomeOtherNiche",
    message: "Hello, just saying hi.",
    maxScore: 50,
  },

  // --- More ready-to-buy phrasing variety (tense/synonym coverage) ---
  {
    name: "we are ready to buy",
    message: "We are ready to buy your product for our whole team.",
    minScore: 65,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "let's get started",
    message: "Sounds great, let's get started right away.",
    // "let's get started" now also matches PURCHASE_COMMITMENT (same priority as budget
    // approved / ready to sign / contract request), so this resolves to PURCHASING, not just
    // READY_TO_BUY.
    minScore: 65,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
  },
  {
    name: "we've decided to go with you",
    message: "After reviewing everything, we've decided to go with you.",
    minScore: 65,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "let's make this happen",
    message: "Let's make this happen, send over whatever you need from us.",
    minScore: 65,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "ready to commit",
    message: "We're ready to commit to a 12-month plan.",
    minScore: 65,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "i'm sold",
    message: "I'm sold, what do we need to do next?",
    minScore: 65,
    expectIntent: "READY_TO_BUY",
  },

  // --- Purchase-immediate phrasing variety ---
  {
    name: "charge my card",
    message: "Go ahead and charge my card, I want to get started now.",
    minScore: 70,
    expectIntentOneOf: ["READY_TO_BUY"],
  },
  {
    name: "place my order",
    message: "I'd like to place my order today if that's possible.",
    minScore: 75,
  },
  {
    name: "finalize the purchase",
    message: "Can we finalize the purchase this afternoon?",
    minScore: 70,
  },
  {
    name: "pay now",
    message: "Where do I pay now to lock in this plan?",
    minScore: 70,
  },

  // --- Urgency variety without buying language (should stay low/medium, never HOT by itself) ---
  {
    name: "urgent tone only",
    message: "This is urgent, please get back to me as soon as possible about your services.",
    maxScore: 70,
  },
  {
    name: "tight deadline no commitment",
    message: "We have a tight deadline internally but haven't decided on a vendor yet.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "eod mention",
    message: "Could someone respond by EOD? Just gathering information for now.",
    maxScore: 60,
  },

  // --- Procurement variety ---
  {
    name: "purchase order number",
    message: "We can issue a PO number this week once pricing is confirmed.",
    minScore: 60,
  },
  {
    name: "statement of work",
    message: "Can you send the statement of work so we can start the procurement process?",
    minScore: 60,
  },
  {
    name: "vendor onboarding paperwork",
    message: "We're ready for vendor onboarding, please send the paperwork.",
    minScore: 65,
  },

  // --- Multi-signal realistic emails (paragraph style) ---
  {
    name: "paragraph: hot lead",
    message:
      "Hello team, following our conversation last week I wanted to confirm that our budget has been approved and we are ready to move forward. Please send the contract as soon as possible so we can sign today.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 95,
    expectAction: "CONTACT_IMMEDIATELY",
  },
  {
    name: "paragraph: warm mid-funnel lead",
    message:
      "Hi, thanks for the info so far. We are still comparing a couple of vendors and would like to see a live demo before we go further. Pricing details would help too.",
    // Demo + pricing interest now reads as genuinely qualified, but the "still comparing"
    // hedge must keep it below the Hot Lead threshold (80) — it isn't appointment-ready.
    expectStatus: LeadStatus.CALIFICADO,
    minScore: 65,
    maxScore: 79,
    expectIntent: "COMPARING_OPTIONS",
  },
  {
    name: "paragraph: cold/early lead",
    message:
      "Hi, I came across your company at a conference last month. We're not actively looking right now but I wanted to learn more about what you offer for future reference.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "paragraph: objection heavy",
    message:
      "Thanks for following up. Unfortunately our budget got cut this quarter and this project is on hold. We're not interested in moving forward right now, please circle back next year.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 30,
    maxConfidence: 0.4,
  },
  {
    name: "paragraph: decision maker fast track",
    message:
      "I'm the founder and final decision maker here. We want to sign today — budget was approved last week and there's real urgency to get this live before our board meeting this week.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 95,
    expectAction: "CONTACT_IMMEDIATELY",
  },

  // --- Additional variety to broaden coverage past 100 cases ---
  {
    name: "quote plus comparison",
    message: "Could you send me a quote? We're also evaluating other providers.",
    expectIntentOneOf: ["COMPARING_OPTIONS", "PRICE_EVALUATION"],
  },
  {
    name: "budget approval typo tolerant phrase",
    message: "budget approval just came through, ready to proceed whenever you are",
    minScore: 80,
    expectIntent: "READY_TO_BUY",
  },
  {
    name: "purchase your solution today literal",
    message: "We would like to purchase your solution today.",
    minScore: 70,
    expectIntentOneOf: ["READY_TO_BUY"],
  },
  {
    name: "authorized to sign",
    message: "I'm authorized to sign on behalf of my company whenever we're ready.",
    expectIntentOneOf: ["DECISION_MAKER", "READY_TO_BUY"],
  },
  {
    name: "still deciding between two vendors",
    message: "We're still deciding between you and another provider, no rush though.",
    expectStatus: LeadStatus.PENDIENTE,
  },
  {
    name: "need a quote for planning, no timeline",
    message: "Need a quote for internal planning purposes, no specific timeline yet.",
    minScore: 65,
    maxScore: 75,
  },
  {
    name: "greenlit plus contact today",
    message: "This has been greenlit internally, can someone contact us today to finalize details?",
    minScore: 65,
  },
  {
    name: "onboarding next week phrasing",
    message: "We'd like to move forward and start onboarding paperwork next week.",
    minScore: 65,
    expectIntentOneOf: ["READY_TO_BUY", "PURCHASING"],
  },
  {
    name: "polite decline",
    message: "We appreciate the outreach but this isn't a good fit for us at this time.",
    expectStatus: LeadStatus.PENDIENTE,
    maxScore: 40,
  },
  {
    name: "curious with no urgency at all, low confidence expected",
    message: "Just curious about your platform, no rush, exploring options for now.",
    maxConfidence: 0.6,
  },

  // --- Calibration regression: mid-funnel comparison hedge must not be misread as Hot ---
  {
    name: "regression: still comparing vendors + demo + pricing should NOT be Hot",
    message: "We are still comparing vendors. We want a demo and pricing before making a decision.",
    expectStatus: LeadStatus.CALIFICADO,
    minScore: 65,
    maxScore: 79,
    expectIntent: "COMPARING_OPTIONS",
  },

  // --- Calibration regression: explicit vendor-selection + implementation must be Hot ---
  {
    name: "regression: selected your company + implementation should be Hot",
    message: "We selected your company and want to begin implementation as soon as possible.",
    expectStatus: LeadStatus.CITA_AGENDADA,
    minScore: 95,
    expectIntent: "PURCHASING",
    expectAction: "CONTACT_IMMEDIATELY",
  },
];

let passed = 0;
for (const testCase of cases) {
  const nicho = testCase.nicho ?? "General";
  const { score, signals } = calculateLeadScore(nicho, testCase.message);
  const status = deriveLeadStatus(score);
  const { clientIntent, recommendedAction, confidenceScore } = deriveAiAnalysis(status, signals);

  try {
    if (testCase.expectStatus) assert.equal(status, testCase.expectStatus, "status");
    if (testCase.minScore !== undefined) assert.ok(score >= testCase.minScore, `score ${score} >= ${testCase.minScore}`);
    if (testCase.maxScore !== undefined) assert.ok(score <= testCase.maxScore, `score ${score} <= ${testCase.maxScore}`);
    if (testCase.expectIntent) assert.equal(clientIntent, testCase.expectIntent, "clientIntent");
    if (testCase.expectIntentOneOf) {
      assert.ok(
        testCase.expectIntentOneOf.includes(clientIntent),
        `clientIntent ${clientIntent} in [${testCase.expectIntentOneOf.join(", ")}]`,
      );
    }
    if (testCase.expectAction) assert.equal(recommendedAction, testCase.expectAction, "recommendedAction");
    if (testCase.minConfidence !== undefined) {
      assert.ok(confidenceScore >= testCase.minConfidence, `confidence ${confidenceScore} >= ${testCase.minConfidence}`);
    }
    if (testCase.maxConfidence !== undefined) {
      assert.ok(confidenceScore <= testCase.maxConfidence, `confidence ${confidenceScore} <= ${testCase.maxConfidence}`);
    }
    passed++;
  } catch (err) {
    console.error(`FAILED: ${testCase.name}`);
    console.error(`  message: "${testCase.message}"`);
    console.error(
      `  got: score=${score} status=${status} clientIntent=${clientIntent} recommendedAction=${recommendedAction} confidence=${confidenceScore}`,
    );
    console.error(`  matchedSignals: ${signals.matchedSignals.map((s) => `${s.category}:${s.phrase}`).join(", ")}`);
    console.error(`  negativeSignals: ${signals.negativeSignals.map((s) => `${s.category}:${s.phrase}`).join(", ")}`);
    console.error(`  urgencyHits: ${signals.urgencyHits.join(", ")}`);
    console.error(`  comboBonuses: ${signals.comboBonuses.map((c) => c.id).join(", ")}`);
    throw err;
  }
}

console.log(`scoring.test.ts: all ${passed} cases passed (${cases.length} total)`);
