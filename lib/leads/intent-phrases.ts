// Data-driven buying-intent phrase library for the lead scoring engine (./scoring.ts).
//
// This is deliberately a set of configurable tables (categories -> weight/stage/phrases,
// plus a combination-bonus rule list) rather than an if/else chain, so growing the phrase
// library to cover more B2B/B2C buying language is a matter of appending strings/rules here,
// never touching the scoring algorithm itself.
//
// Coverage note: each category lists many concrete phrasings (synonyms, tenses, plural forms,
// common business phrasing) rather than a single canonical keyword, so the effective phrase
// surface across all categories is in the many hundreds. Word-boundary substring matching
// (see scoring.ts) means e.g. "purchase"/"purchasing"/"purchased" are listed explicitly where
// the distinction matters, keeping matching predictable instead of relying on stemming.

export type BuyingStage =
  | "EARLY_RESEARCH"
  | "COMPARING_OPTIONS"
  | "PRICE_EVALUATION"
  | "DECISION_MAKER"
  | "READY_TO_BUY"
  | "PURCHASING";

// Higher number = further along the funnel. Used to pick a single "most advanced" stage when
// a message matches categories that map to multiple stages.
export const STAGE_PRIORITY: Record<BuyingStage, number> = {
  EARLY_RESEARCH: 1,
  COMPARING_OPTIONS: 2,
  PRICE_EVALUATION: 3,
  DECISION_MAKER: 4,
  READY_TO_BUY: 5,
  PURCHASING: 6,
};

export type SignalCategory =
  | "GENERAL_INTEREST"
  | "PRICING"
  | "DEMO_REQUEST"
  | "COMPARISON"
  | "BUDGET_APPROVED"
  | "DECISION_AUTHORITY"
  | "READY_TO_BUY"
  | "PURCHASE_IMMEDIATE"
  | "PROCUREMENT"
  | "PURCHASE_COMMITMENT"
  | "NEGATIVE";

export interface SignalCategoryConfig {
  weight: number;
  // null only for NEGATIVE, which doesn't advance a buying stage.
  stage: BuyingStage | null;
  phrases: string[];
}

export const SIGNAL_CATEGORIES: Record<SignalCategory, SignalCategoryConfig> = {
  GENERAL_INTEREST: {
    weight: 5,
    stage: "EARLY_RESEARCH",
    phrases: [
      "interested", "very interested", "quite interested", "i'm interested", "im interested",
      "we are interested", "we're interested", "curious about", "curious to learn",
      "would like to learn more", "want to learn more", "tell me more", "can you tell me more",
      "learn more about", "more information", "more info", "send me information", "send me info",
      "i'd like more details", "id like more details", "more details", "looking into",
      "just looking into", "exploring options", "exploring solutions", "exploring your product",
      "researching", "doing research", "just researching", "checking out your product",
      "checking out your service", "browsing your website", "saw your website", "saw your ad",
      "saw your post", "found you online", "following up on", "reaching out to learn",
      "what does your product do", "what does your platform do", "what do you offer",
      "can you explain", "could you explain", "i have some questions", "i have a question",
      "quick question", "general question", "just a question", "thinking about",
      "considering", "might be interested", "could be interested", "would love to know more",
      "keen to learn", "keen to know", "wanted to know more", "wanted to ask about",
      "can you tell me about your services", "what services do you provide",
    ],
  },
  PRICING: {
    weight: 25,
    stage: "PRICE_EVALUATION",
    phrases: [
      "pricing", "price", "prices", "priced", "cost", "costs", "how much does it cost",
      "how much is it", "how much do you charge", "what's the price", "whats the price",
      "what is the cost", "what's the cost", "price list", "pricing list", "pricing plans",
      "pricing tiers", "pricing options", "get a quote", "request a quote", "send me a quote",
      "quote please", "need a quote", "want a quote", "ballpark price", "ballpark figure",
      "rough estimate", "cost estimate", "price estimate", "pricing information",
      "pricing details", "plan pricing", "subscription price", "monthly price", "annual price",
      "what packages do you offer", "package pricing", "pricing structure", "is there a discount",
      "any discounts", "discount available", "do you offer discounts", "what's included in the price",
      "whats included in the price", "total cost", "all-in cost", "how much would this cost us",
    ],
  },
  DEMO_REQUEST: {
    weight: 35,
    stage: "PRICE_EVALUATION",
    phrases: [
      "schedule a demo", "schedule demo", "book a demo", "book demo", "request a demo",
      "request demo", "set up a demo", "set up demo", "arrange a demo",
      "can we schedule a demo", "can you schedule a demo", "would like a demo", "want a demo",
      "need a demo", "see a demo", "see the product in action", "product tour",
      "give us a demo", "give me a demo", "walk us through the product",
      "walk me through the product", "live demo", "demo call", "demo session",
      "product walkthrough", "schedule a call", "schedule a meeting", "book a call",
      "book a meeting", "set up a call", "set up a meeting", "arrange a call",
      "can we set up a time to talk", "can we hop on a call", "let's hop on a call",
      "lets hop on a call", "let's set up a time", "lets set up a time", "free trial",
      "start a trial", "trial access", "sign up for a trial", "request a trial",
      "can we do a walkthrough", "book a consultation", "schedule a consultation",
    ],
  },
  COMPARISON: {
    weight: 8,
    stage: "COMPARING_OPTIONS",
    phrases: [
      "comparing", "comparing options", "comparing vendors", "comparing solutions",
      "comparing providers", "versus", " vs ", "compared to", "how do you compare",
      "how does this compare", "looking at other options", "evaluating other options",
      "evaluating vendors", "evaluating providers", "shopping around", "weighing our options",
      "considering alternatives", "considering other vendors", "what makes you different",
      "why should we choose you", "competitor", "competitors", "alternative to",
      "alternative solution", "other companies we're considering", "other companies were considering",
      "we are also talking to", "we're also talking to", "we are also evaluating",
      "we're also evaluating", "still deciding between", "torn between",
      "narrowing down our options", "shortlist", "on our shortlist", "how are you different from",
    ],
  },
  BUDGET_APPROVED: {
    weight: 58,
    stage: "PRICE_EVALUATION",
    phrases: [
      "budget approved", "budget is approved", "budget has been approved", "budget got approved",
      "we have budget approved", "budget approval", "got budget approval",
      "received budget approval", "budget was approved", "approved budget",
      "our budget is approved", "budget confirmed", "budget is confirmed", "budget secured",
      "have secured budget", "funds approved", "funds have been approved", "we have the budget",
      "we have budget", "budget is allocated", "budget allocated", "allocated funds",
      "we've allocated budget", "weve allocated budget", "finance approved this",
      "finance has signed off", "cfo approved", "executive approval", "we got sign-off",
      "we got sign off", "got the green light", "we have the green light", "greenlit",
      "greenlighted", "budget is not an issue", "money is not an issue",
      "price is not a problem", "we have funding for this", "funding is in place",
    ],
  },
  DECISION_AUTHORITY: {
    weight: 20,
    stage: "DECISION_MAKER",
    phrases: [
      "i'm the decision maker", "im the decision maker", "i am the decision maker",
      "i make the final decision", "i have the final say", "i can make the decision",
      "i have decision-making authority", "i have authority to", "i'm authorized to",
      "im authorized to", "i am authorized to", "i can approve this",
      "i can sign off on this", "i'm the one who decides", "im the one who decides",
      "the final decision is mine", "final decision", "i report directly to the ceo", "i'm the ceo", "im the ceo",
      "i'm the owner", "im the owner", "i'm the founder", "im the founder", "i'm the vp",
      "im the vp", "i'm the director", "im the director", "as the decision maker",
      "decision rests with me", "i have full authority", "i can green light this",
      "this is my call", "my call to make", "i have the authority to sign",
    ],
  },
  READY_TO_BUY: {
    weight: 35,
    stage: "READY_TO_BUY",
    phrases: [
      "ready to buy", "ready to purchase", "ready to move forward", "ready to get started",
      "ready to sign", "ready to sign up", "ready to commit", "ready to proceed",
      "we're ready to buy", "were ready to buy", "we are ready to buy",
      "we're ready to move forward", "were ready to move forward", "i'm ready to buy",
      "im ready to buy", "i'm ready to purchase", "im ready to purchase",
      "i'm ready to move forward", "im ready to move forward", "i'm ready to get started",
      "im ready to get started", "want to move forward", "want to get started",
      "want to proceed", "let's move forward", "lets move forward", "let's get started",
      "lets get started", "let's proceed", "lets proceed", "let's do this", "lets do this",
      "we want to proceed", "we'd like to proceed", "wed like to proceed",
      "we want to move forward", "we're ready to sign", "were ready to sign",
      "ready to finalize", "ready to close", "decided to move forward",
      "we've decided to move forward", "weve decided to move forward",
      "we've decided to go with you", "weve decided to go with you", "we choose you",
      "we want to go with you", "we're going with you", "were going with you", "count us in",
      "sign us up", "i'm sold", "im sold", "we're sold", "were sold",
      "let's make this happen", "lets make this happen", "let's get this done", "lets get this done",
    ],
  },
  PURCHASE_IMMEDIATE: {
    weight: 40,
    stage: "READY_TO_BUY",
    phrases: [
      "buy today", "buy now", "purchase today", "purchase now", "purchasing today",
      "sign today", "sign now", "sign the contract today", "sign the agreement today",
      "close today", "close the deal today", "complete the purchase",
      "complete the purchase today", "checkout now", "ready to check out",
      "want to check out now", "take my payment", "charge my card", "process the payment",
      "process my payment", "i want to pay now", "pay now", "finalize the purchase",
      "finalize the order", "place the order", "place my order", "i'd like to place an order",
      "id like to place an order", "want to buy right now", "buy it right now",
      "purchase it right now", "want to purchase immediately", "ready to purchase immediately",
      "we're buying today", "were buying today", "we're purchasing today", "were purchasing today",
      "going to buy today", "purchase your solution today", "buy your solution today",
    ],
  },
  PROCUREMENT: {
    weight: 30,
    stage: "PURCHASING",
    phrases: [
      "send the contract", "send contract", "send over the contract", "send the agreement",
      "send the invoice", "send invoice", "send us the invoice", "please send the invoice",
      "procurement approved", "procurement has approved", "procurement process",
      "purchase order", "po number", "issue a po", "issuing a po", "we'll issue a po",
      "well issue a po", "legal review", "in legal review", "sent to legal",
      "legal is reviewing", "pending legal review", "legal has approved", "pricing approved",
      "pricing has been approved", "contract review", "reviewing the contract",
      "ready to sign the contract", "please send the contract for signature",
      "send the msa", "send the sow", "statement of work", "master service agreement",
      "vendor onboarding", "onboarding paperwork", "send the paperwork",
      "finalize the paperwork", "procurement paperwork",
    ],
  },
  // Explicit purchase-commitment language: the buyer is naming a concrete next step (signing,
  // proceeding, an approved solution, kicking off implementation) rather than just expressing
  // interest or budget readiness, so this sits above the other categories on weight.
  PURCHASE_COMMITMENT: {
    weight: 58,
    stage: "PURCHASING",
    phrases: [
      "ready to sign", "sign contract", "sign the contract", "sign a contract",
      "move forward", "procurement approved", "purchase approved", "approved purchase",
      "approved by procurement", "purchasing approved", "approved solution",
      "start implementation", "start the implementation",
      "we selected your company", "selected your company", "selected your solution",
      "we chose your company", "chose your company", "we chose your solution",
      "want to begin implementation", "begin implementation", "ready for onboarding",
      "let's get started", "lets get started", "ready to get started",
      // Natural-language procurement-approval phrasing: distinctive multi-word fragments
      // ("X team/department approved", "approved the order", "purchase/internal approval ...")
      // rather than a bare "approved", so ordinary uses of the word "approved" outside a
      // procurement/purchase context don't trigger this category.
      "procurement team approved", "procurement department approved",
      "purchasing team approved", "purchasing department approved",
      "approved the order", "purchase approval", "internal approval",
    ],
  },
  NEGATIVE: {
    weight: -35,
    stage: null,
    phrases: [
      "just browsing", "just looking", "just exploring", "not ready to buy", "not ready yet",
      "not ready to move forward", "not looking to buy", "not planning to purchase",
      "no budget", "no budget right now", "don't have budget", "dont have budget",
      "not interested", "no longer interested", "not the right time", "bad timing",
      "maybe later", "maybe next quarter", "maybe next year", "still researching",
      "still comparing", "still deciding", "haven't decided", "havent decided", "no rush",
      "not in a hurry", "not urgent", "low priority", "not a priority", "on hold",
      "this is on hold", "project is on hold", "budget got cut", "budget was cut",
      "lost funding", "put this on pause", "pausing this", "need to think about it",
      "need more time", "let me think about it", "will get back to you", "we'll circle back",
      "well circle back", "circle back later", "unsubscribe", "stop contacting me",
      "remove me from your list", "not a good fit", "doesn't fit our needs",
      "doesnt fit our needs", "out of our price range", "too expensive", "can't afford",
      "cant afford it",
    ],
  },
};

// Urgency is a separate axis from buying stage: it can attach to any stage (an early-research
// message can still be time-pressured) and is scored/reported independently.
export const URGENCY_PHRASES: string[] = [
  "today", "this week", "this month", "right away", "immediately", "urgent", "urgently",
  "asap", "as soon as possible", "as fast as possible", "need this now", "need it now",
  "need now", "right now", "as quickly as possible", "quickly", "without delay",
  "no time to lose", "time sensitive", "time-sensitive", "deadline", "we have a deadline",
  "our deadline is", "by end of week", "by end of day", "eod", "by tomorrow",
  "before the end of the month", "can't wait", "cant wait", "need to move fast", "moving fast",
  "fast turnaround", "expedite", "expedited", "hurry", "hurry up", "promptly",
  "at your earliest convenience", "earliest availability", "earliest opening",
  "next available slot", "sooner rather than later", "we need to act fast",
  "we're on a tight timeline", "were on a tight timeline", "tight timeline", "tight deadline",
];

export const URGENCY_WEIGHT_PER_HIT = 7;
export const URGENCY_MAX_HITS = 3;

// Words checked just before a positive-category match to catch negated phrasing (e.g. "not
// ready to buy" must not score as a positive READY_TO_BUY signal). Deliberately a flat list
// rather than full NLP negation scope resolution -- good enough for short sales inquiries.
export const NEGATION_WORDS = [
  "not", "never", "no", "n't", "isn't", "aren't", "wasn't", "weren't", "won't", "wouldn't",
  "don't", "doesn't", "didn't", "can't", "cannot", "without", "hardly", "barely",
];

export interface CombinationBonusRule {
  id: string;
  label: string;
  bonus: number;
  // Each inner array is an "at least one of these categories matched" group; every group
  // must be satisfied for the rule to fire (i.e. groups are AND'ed, categories within a group
  // are OR'ed).
  requiresAllOf: SignalCategory[][];
  requiresUrgency?: boolean;
}

export const COMBINATION_BONUSES: CombinationBonusRule[] = [
  {
    id: "budget_ready_urgent",
    label: "Budget approved + ready to buy + urgency",
    bonus: 20,
    requiresAllOf: [["BUDGET_APPROVED"], ["READY_TO_BUY", "PURCHASE_IMMEDIATE", "PURCHASE_COMMITMENT"]],
    requiresUrgency: true,
  },
  {
    id: "demo_ready_combo",
    label: "Demo requested while ready to buy",
    bonus: 10,
    requiresAllOf: [["DEMO_REQUEST"], ["READY_TO_BUY", "PURCHASE_IMMEDIATE", "PURCHASE_COMMITMENT"]],
  },
  {
    id: "procurement_budget_combo",
    label: "Procurement in motion with approved budget",
    bonus: 15,
    requiresAllOf: [["PROCUREMENT"], ["BUDGET_APPROVED"]],
  },
  {
    id: "authority_ready_combo",
    label: "Decision maker ready to proceed",
    bonus: 15,
    requiresAllOf: [
      ["DECISION_AUTHORITY"],
      ["READY_TO_BUY", "PURCHASE_IMMEDIATE", "PROCUREMENT", "PURCHASE_COMMITMENT"],
    ],
  },
  {
    id: "price_comparison_combo",
    label: "Actively comparing on price",
    bonus: 5,
    requiresAllOf: [["PRICING"], ["COMPARISON"]],
  },
  // Negative bonus (penalty): a buyer who is still comparing vendors but also asks for a demo
  // and/or pricing is genuinely engaged (those signals still count), but the comparison/hedging
  // language means they're not appointment-ready yet -- caps the score below the hot threshold
  // instead of letting the demo/pricing weight alone push it into "Hot Lead" territory.
  {
    id: "comparison_hedge_caps_readiness",
    label: "Comparison/hedging language undercuts demo or pricing readiness",
    bonus: -8,
    requiresAllOf: [["COMPARISON"], ["DEMO_REQUEST", "PRICING"]],
  },
];
