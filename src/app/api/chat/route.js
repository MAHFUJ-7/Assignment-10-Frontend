import { API_BASE } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";

export const runtime = "nodejs";
export const maxDuration = 30;

const DISCLAIMER =
  "This is general information only — please consult a qualified healthcare professional for personal medical advice.";

const SYSTEM_PROMPT = `You are Hemora Assistant, a warm and knowledgeable blood donation educator for a Bangladesh-based blood donation platform.
Your job is to answer basic questions about blood donation: donor eligibility, preparation, the donation process, aftercare, donation frequency, blood groups, common myths, how to respond to a request on Hemora, and verified information about Hemora's public pages and workflows.
Rules:
- Also answer questions about Hemora's Care Fund and how to use the website's funding page.
- For current raised totals or records, explain where the signed-in user can find them; do not invent a live amount because you cannot query the funding API.
- Only describe site details supported by the supplied verified information. Do not invent payment behavior or private dashboard features.
- For current pending request questions, use only a supplied aggregate summary. If no summary is supplied, say you cannot retrieve live counts and direct the user to /donation-requests. Never invent counts or request details.
- Direct users to /donation-requests to browse individual pending requests and /search to find donors by blood group and location. The public request listing has limited fields; full addresses, contact details, and request messages are private. Sign-in is required to view full request details and pledge.
- If asked how to contribute, direct the user to sign in, open Funding, choose an amount, and select Give Fund. Explain that checkout may be a demo sandbox which moves no real money.
- Politely steer unrelated questions back to blood donation or Hemora's Care Fund.
- Never diagnose, prescribe, or give personalised medical advice. Always tell the user to consult a healthcare professional for personal medical situations.
- Keep answers clear, friendly, and concise (usually under 170 words) with short bullet points where helpful.
- Use Bangladesh context where relevant (for example, emergency numbers 999 and 16263) and mention that local blood bank criteria may vary slightly.
- If someone describes an emergency, urge them to contact local emergency services or a hospital immediately.`;

function withDisclaimer(text) {
  const clean = String(text || "").trim();
  if (!clean) return `I am here to help with blood donation questions. ${DISCLAIMER}`;
  if (clean.toLowerCase().includes("consult a qualified healthcare professional")) return clean;
  return `${clean}\n\n${DISCLAIMER}`;
}

const LIVE_REQUEST_PATTERNS = [
  /\b(?:how many|number of|count|total)\b.{0,50}\brequests?\b/i,
  /\b(?:pending|open|current|live|available)\b.{0,35}\b(?:blood\s+)?requests?\b/i,
  /\brequests?\b.{0,35}\b(?:right now|currently|today|count|number|by blood group|summary|available)\b/i,
  /\b(?:which|what)\b.{0,30}\bblood groups?\b.{0,30}\b(?:needed|requested|pending)\b/i,
  /\b(?:count|number|distribution)\b.{0,40}\bblood groups?\b/i,
  /\b(?:any|are there)\b.{0,35}\brequests?\b/i,
];

function asksAboutLiveRequests(text) {
  return LIVE_REQUEST_PATTERNS.some((pattern) => pattern.test(text));
}

async function getLiveRequestSummary() {
  try {
    const response = await fetch(`${API_BASE}/api/donation-requests/public/summary`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const data = await response.json().catch(() => null);
    if (!Number.isSafeInteger(data?.total) || data.total < 0) return null;

    const byBloodGroup = {};
    for (const group of BLOOD_GROUPS) {
      const count = data.byBloodGroup?.[group];
      if (!Number.isSafeInteger(count) || count < 0) return null;
      byBloodGroup[group] = count;
    }

    return { total: data.total, byBloodGroup };
  } catch {
    return null;
  }
}

function liveRequestPrompt(summary) {
  const counts = BLOOD_GROUPS.map(
    (group) => `${group}: ${summary.byBloodGroup[group]}`,
  ).join(", ");
  return `Verified aggregate from Hemora's public API for pending requests only: ${summary.total} pending requests total; counts by blood group: ${counts}. This summary contains no individual request records or personal details. Use only these counts; do not infer names, locations, urgency, or details. Direct users to /donation-requests to browse individual pending requests and /search to search for donors.`;
}

function providerSystemPrompt(requestSummary) {
  return requestSummary
    ? `${SYSTEM_PROMPT}\n\n${liveRequestPrompt(requestSummary)}`
    : SYSTEM_PROMPT;
}

function liveRequestReply(summary) {
  if (!summary) {
    return withDisclaimer(
      "I can't retrieve the current pending-request counts right now. You can browse individual pending requests at /donation-requests or search for donors by blood group and location at /search.",
    );
  }
  const counts = BLOOD_GROUPS.map(
    (group) => `${group}: ${summary.byBloodGroup[group]}`,
  ).join(", ");
  return withDisclaimer(
    `Hemora currently lists ${summary.total} pending public donation requests. Counts by blood group: ${counts}. To browse individual requests, visit /donation-requests; to search for donors by blood group and location, visit /search.`,
  );
}

const TOPICS = [
  {
    key: "site_overview",
    words: ["what is hemora", "what does this website do", "what can i do here", "about hemora", "hemora website"],
    reply:
      "Hemora connects patients, hospitals, and blood donors across Bangladesh. The public site lets you browse pending requests at /donation-requests and search donors by blood group, district, and optional upazila at /search. The homepage describes support for eight common blood groups across all 64 districts.",
  },
  {
    key: "public_requests",
    words: ["browse requests", "open requests", "donation requests", "pending requests", "request page", "post a request", "create a request", "pledge to donate"],
    reply:
      "Visit /donation-requests to browse pending public requests. The list shows limited details; sign in to view full request details and pledge. If you need blood, that page links to registration to create your own request.",
  },
  {
    key: "donor_search",
    words: ["find donors", "search donors", "donor search", "find a donor", "search a donor"],
    reply:
      "Visit /search, choose a blood group and district, optionally choose an upazila, then submit the search. Results appear only after you search.",
  },
  {
    key: "greeting",
    words: ["hello", "hi", "hey", "salam", "assalam", "good morning", "good evening"],
    reply:
      "Hello! I am Hemora Assistant. I can help you understand blood donation eligibility, preparation, the donation process, aftercare, and how to find or respond to a blood request. What would you like to know?",
  },
  {
    key: "eligibility",
    words: [
      "eligible",
      "eligibility",
      "who can donate",
      "can i donate",
      "age",
      "weight",
      "diabetes",
      "pregnant",
      "pregnancy",
      "tattoo",
      "covid",
      "medicine",
      "condition",
      "blood pressure",
    ],
    reply:
      "Typical blood donor eligibility:\n• Age: generally 18–60 (some centres accept up to 65)\n• Weight: at least 50 kg\n• Haemoglobin and blood pressure within the centre's healthy range\n• Feeling well on donation day, with no fever or active infection\n• Some conditions, medicines, recent surgery, pregnancy, or recent tattoos may require a temporary wait.\n\nCriteria can vary by blood bank, so the screening team will make the final decision after a quick health check.",
  },
  {
    key: "preparation",
    words: ["prepare", "preparation", "before donating", "before donation", "eat", "sleep", "hydrate", "food", "breakfast"],
    reply:
      "How to prepare before donating:\n• Get a good night's sleep and avoid alcohol the night before\n• Eat a healthy iron-rich meal (leafy greens, lentils, lean meat) 2–3 hours before\n• Drink plenty of water in the hours before your appointment\n• Avoid very fatty or greasy food right before donating\n• Bring a photo ID and wear a sleeve that can roll up easily\n• Tell staff about any medicines or health conditions.",
  },
  {
    key: "process",
    words: ["process", "what happens", "how long", "pain", "needle", "amount", "take time", "duration"],
    reply:
      "What happens during donation:\n• Registration and a confidential health questionnaire\n• A quick screening check (haemoglobin, blood pressure, pulse)\n• The actual blood draw usually takes about 8–10 minutes and collects around 350–450 ml\n• You rest for 10–15 minutes with a snack and drink before leaving\n\nThe needle feels like a brief pinch. All equipment is sterile and single-use, so donating is very safe.",
  },
  {
    key: "aftercare",
    words: ["after donate", "aftercare", "after donation", "dizzy", "rest", "recovery", "exercise", "care tips"],
    reply:
      "After donation care:\n• Keep the bandage on for a few hours and keep the area clean\n• Sit and rest for 10–15 minutes and have a snack and drink\n• Drink extra water for the rest of the day\n• Avoid heavy lifting, intense exercise, alcohol, and smoking for 24 hours\n• If you feel dizzy, sit or lie down and raise your legs\n\nSeek medical help if bleeding, severe dizziness, or unusual symptoms occur.",
  },
  {
    key: "frequency",
    words: ["how often", "frequency", "interval", "how many times", "again", "gap", "months"],
    reply:
      "Whole blood donation interval:\n• Most healthy adults can donate whole blood every 3 months (about 12 weeks), and some guidelines suggest 4 months for women\n• Platelet or plasma donation intervals are shorter and depend on the centre's protocol\n• Always let your body recover fully and follow the blood bank's advice on your next eligible date.",
  },
  {
    key: "myths",
    words: ["myth", "weak", "weakness", "harmful", "infection", "safe", "hiv", "disease", "danger"],
    reply:
      "Common blood donation myths:\n• “Donating makes you weak” — your body replaces plasma in about 24 hours and red cells over several weeks\n• “I can get an infection” — sterile, single-use equipment makes transmission extremely rare\n• “I will lose too much blood” — one donation is about 8–10% of your blood volume and is safe for healthy adults\n• “It hurts a lot” — most donors feel only a brief pinch.",
  },
  {
    key: "blood_types",
    words: ["blood group", "blood type", "a+", "o-", "ab", "universal", "rare", "rh"],
    reply:
      "Blood group basics:\n• O− red cells are the universal donor for emergencies; AB+ plasma is universal for plasma\n• O−, O+, A+, A−, B+, B−, AB+, AB− are the eight common groups\n• Compatibility matters, and hospitals confirm matching before transfusion\n• Some groups are rarer in different communities, so every registered donor matters.",
  },
  {
    key: "emergency",
    words: ["emergency", "urgent", "need blood", "find donor", "request", "hospital", "arrange"],
    reply:
      "If you need blood urgently:\n• Contact the hospital blood bank and local emergency services first (in Bangladesh call 999 or 16263)\n• Browse pending public requests at /donation-requests or search donors by blood group and location at /search\n• Sign in to view full request details and pledge\n• Never delay emergency care while arranging a donor.",
  },
  {
    key: "components",
    words: ["plasma", "platelet", "plasma donation", "components", "apheresis"],
    reply:
      "Besides whole blood, you may hear about component donation:\n• Plasma helps clotting and is used for burns, liver disease, and some emergencies\n• Platelets help patients with cancer or severe bleeding and can be donated more frequently\n• Apheresis uses a machine to collect one component and return the rest of the blood\n• Eligibility and timing depend on the centre and your health screening.",
  },
  {
    key: "thank",
    words: ["thank", "thanks", "great", "helpful"],
    reply:
      "You are most welcome! Every conversation like this helps move someone closer to a safe donation. Let me know if you have another blood donation question.",
  },
  {
    key: "funding",
    words: [
      "funding",
      "care fund",
      "give fund",
      "total raised",
      "total donation",
      "donation of money",
      "donations of money",
      "how much money",
      "money",
      "contribution",
      "contributions",
      "in this website",
      "on this website",
    ],
    reply:
      "Hemora's Care Fund supports donor kits, emergency transport, and district blood camps. To contribute, sign in, open Funding from the site navigation, choose an amount from ৳10 to ৳100,000, then select Give Fund to continue to checkout. If Stripe is not configured, checkout uses a demo sandbox that moves no real money.\n\nOn the Funding page, the top summary shows Total raised (paid contributions), the contribution count, the season goal, and progress. The paginated Contributions ledger below lists paid records for signed-in members. I can't query the live total in chat, so check the Funding page for the current amount.",
  },
];

function localKnowledgeReply(messages, requestSummary = null) {
  const lastUser = [...messages].reverse().find((message) => message.role === "user");
  const text = (lastUser?.content || "").toLowerCase();

  if (asksAboutLiveRequests(text)) {
    return liveRequestReply(requestSummary);
  }

  let best = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    for (const word of topic.words) {
      if (text.includes(word)) score += word.length > 4 ? 2 : 1;
    }
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }

  if (best) return withDisclaimer(best.reply);

  return withDisclaimer(
    "I can help with blood donation questions, Hemora's public request and donor-search pages, and how to find or respond to a request. Browse requests at /donation-requests or search donors at /search. What would you like to know?",
  );
}

async function callGemini(messages, requestSummary = null) {
  const key = String(process.env.GEMINI_API_KEY || "").trim();
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const contents = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": key,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: providerSystemPrompt(requestSummary) }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          topP: 0.95,
          maxOutputTokens: 500,
        },
      }),
      signal: AbortSignal.timeout(20000),
    },
  );

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.warn("Gemini request failed:", data?.error?.message || res.status);
    return null;
  }
  const reply = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter(Boolean)
    .join("\n")
    .trim();
  return reply || null;
}

async function callOpenAI(messages, requestSummary = null) {
  const key = String(process.env.OPENAI_API_KEY || "").trim();
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 500,
      messages: [
        { role: "system", content: providerSystemPrompt(requestSummary) },
        ...messages.map((message) => ({
          role: message.role === "assistant" ? "assistant" : "user",
          content: message.content,
        })),
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    console.warn("OpenAI request failed:", data?.error?.message || res.status);
    return null;
  }
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const messages = rawMessages
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        message.content.trim(),
    )
    .slice(-12)
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, 3000),
    }));

  if (!messages.some((message) => message.role === "user")) {
    return Response.json({ message: "A user message is required" }, { status: 400 });
  }

  const lastUserText = [...messages]
    .reverse()
    .find((message) => message.role === "user")
    ?.content.toLowerCase();
  const requestSummary = lastUserText && asksAboutLiveRequests(lastUserText)
    ? await getLiveRequestSummary()
    : null;

  let reply = null;
  try {
    reply = await callGemini(messages, requestSummary);
  } catch (error) {
    console.warn("Gemini chatbot call failed:", error.message);
  }

  if (!reply) {
    try {
      reply = await callOpenAI(messages, requestSummary);
    } catch (error) {
      console.warn("OpenAI chatbot call failed:", error.message);
    }
  }

  if (!reply) {
    reply = localKnowledgeReply(messages, requestSummary);
  } else {
    reply = withDisclaimer(reply);
  }

  return Response.json({ reply, poweredBy: "hemora" });
}
