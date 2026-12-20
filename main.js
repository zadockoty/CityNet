const API_BASE = "";

const TRANSLATIONS = {
  en: {
    nav_features: "Features", nav_pricing: "Pricing", nav_how: "How it Works", nav_faq: "FAQ", nav_cta: "Get Started",
    hero_badge: "Trusted by 12,000+ networks worldwide",
    hero_title: "The Complete WiFi Management Platform",
    hero_sub: "Control every access point, guest portal, VLAN and security policy from one beautiful dashboard. Cloud or on-premise. Built for homes, businesses and multi-site operators.",
    hero_cta1: "Start Free Trial", hero_cta2: "How to Pay",
    hero_point1: "14-day free trial", hero_point2: "No credit card required", hero_point3: "M-Pesa accepted",
    dash_title: "AetherLink Dashboard", dash_clients: "Clients", dash_aps: "APs Online", dash_throughput: "Throughput",
    trust_title: "Built for networks across East Africa and beyond",
    features_title: "Everything you need to run great WiFi",
    features_sub: "From a single home network to hundreds of sites — one platform handles it all.",
    f1_title: "Cloud & On-Premise", f1_desc: "Host in our secure cloud or deploy fully on your own servers. Switch anytime with zero downtime.",
    f2_title: "AI Optimization", f2_desc: "Automatic channel selection, power tuning and load balancing. Your network gets smarter every day.",
    f3_title: "Guest Captive Portal", f3_desc: "Beautiful branded login pages, voucher codes, social login, time limits and marketing capture.",
    f4_title: "Enterprise Security", f4_desc: "WPA3, RADIUS, VLAN isolation, client isolation, firewall rules and rogue AP detection.",
    f5_title: "Multi-Site Management", f5_desc: "Manage dozens of locations from one account. Role-based access for teams and partners.",
    f6_title: "Mobile Apps", f6_desc: "iOS & Android apps for monitoring, alerts, and quick changes while you're on the move.",
    f7_title: "Deep Analytics", f7_desc: "Real-time clients, bandwidth usage, signal quality, roaming history and custom reports.",
    f8_title: "Vendor Agnostic", f8_desc: "Works with most major AP brands. Migrate existing hardware without ripping and replacing.",
    f9_title: "24/7 Support", f9_desc: "Local East African support team + global experts. WhatsApp, email and priority phone.",
    how_title: "Up and running in minutes", how_sub: "Simple setup. Powerful results.",
    how1_title: "Create your account", how1_desc: "Sign up free. Choose cloud or download the on-premise controller.",
    how2_title: "Adopt your devices", how2_desc: "Point your access points to AetherLink. They appear automatically.",
    how3_title: "Configure & enjoy", how3_desc: "Set SSIDs, security, guest portal and policies. Done.",
    pricing_title: "Simple, transparent pricing", pricing_sub: "Start free. Scale when you're ready. All plans include core features.",
    plan_free: "Starter", plan_free_desc: "Perfect for home & small office",
    plan_pro: "Professional", plan_pro_desc: "For growing businesses",
    plan_ent: "Enterprise", plan_ent_desc: "Unlimited scale & control",
    per_month: "/month", popular: "MOST POPULAR",
    pf1: "Up to 5 Access Points", pf2: "1 Site", pf3: "Basic analytics", pf4: "Community support", pf5: "Captive portal (basic)",
    pp1: "Up to 50 Access Points", pp2: "10 Sites", pp3: "AI optimization", pp4: "Advanced analytics & reports", pp5: "Full captive portal + vouchers", pp6: "Priority email support", pp7: "Mobile apps",
    pe1: "Unlimited Access Points", pe2: "Unlimited Sites", pe3: "Everything in Pro", pe4: "SSO / SAML", pe5: "API access & webhooks", pe6: "Dedicated support + WhatsApp", pe7: "Custom SLA",
    btn_start: "Get Started Free", btn_choose: "Choose Professional", btn_contact: "Contact Sales",
    how_pay_btn: "See how to pay (M-Pesa, Cards & more)", faq_title: "Frequently Asked Questions",
    cta_title: "Ready to take control of your WiFi?", cta_sub: "Join thousands of networks already running on AetherLink.",
    cta_btn1: "Start Free Trial", cta_btn2: "Payment Options",
    footer_desc: "The complete WiFi management platform for modern networks.",
    footer_product: "Product", footer_support: "Support", footer_legal: "Legal",
    footer_privacy: "Privacy Policy", footer_terms: "Terms of Service", footer_rights: "All rights reserved.",
    footer_made: "Made for East Africa & the world 🌍",
    pay_title: "How to Pay", pay_intro: "Choose the method that works best for you. We support local and international payments.",
    selected_plan: "Selected plan:", pay_mpesa: "M-Pesa (Recommended)", pay_mpesa_sub: "Kenya, Tanzania & East Africa",
    mpesa1: "Go to M-Pesa menu on your phone", mpesa2: "Select Lipa na M-Pesa → Pay Bill",
    mpesa3: "Business Number: 400400", mpesa4: "Account Number: Your email or phone",
    mpesa5: "Enter amount matching your plan", mpesa6: "Enter your M-Pesa PIN and confirm",
    mpesa_note: "After payment, reply with the M-Pesa code on WhatsApp or email for instant activation.",
    pay_card: "Credit / Debit Card", pay_card_desc: "Secure payment via our checkout. Instant activation.", pay_card_btn: "Pay with Card",
    pay_bank: "Bank Transfer", pay_bank_sub: "Kenya, Tanzania, International",
    bank_name: "Bank:", bank_acc: "Account Name:", bank_num: "Account No:",
    pay_help_title: "Need help?",
    pay_help: "WhatsApp us at +254 700 000 000 or email billing@aetherlink.example — we activate accounts within minutes during business hours."
  },
  sw: {
    nav_features: "Vipengele", nav_pricing: "Bei", nav_how: "Jinsi Inavyofanya Kazi", nav_faq: "Maswali", nav_cta: "Anza Sasa",
    hero_badge: "Inaaminika na mitandao 12,000+ duniani",
    hero_title: "Mfumo Kamili wa Kusimamia WiFi",
    hero_sub: "Dhibiti kila access point, lango la wageni, VLAN na sera za usalama kutoka dashibodi moja. Wingu au seva yako.",
    hero_cta1: "Jaribu Bure", hero_cta2: "Jinsi ya Kulipa",
    hero_point1: "Jaribio la siku 14 bure", hero_point2: "Hakuna kadi inayohitajika", hero_point3: "M-Pesa inakubaliwa",
    dash_title: "Dashibodi ya AetherLink", dash_clients: "Wateja", dash_aps: "AP Mtandaoni", dash_throughput: "Kasi",
    trust_title: "Imejengwa kwa mitandao Afrika Mashariki na kwingineko",
    features_title: "Kila unachohitaji kuendesha WiFi bora",
    features_sub: "Kuanzia nyumbani hadi maeneo mamia — jukwaa moja linatosha.",
    f1_title: "Wingu & Seva ya Ndani", f1_desc: "Tumia wingu letu salama au weka kwenye seva zako. Badilisha wakati wowote bila usumbufu.",
    f2_title: "Uboreshaji wa AI", f2_desc: "Uchaguzi wa chaneli kiotomatiki, marekebisho ya nguvu na ugawaji wa mzigo.",
    f3_title: "Lango la Wageni", f3_desc: "Kurasa za kuingia zenye chapa yako, vocha, muda maalum na ukusanyaji wa taarifa.",
    f4_title: "Usalama wa Kiwango cha Juu", f4_desc: "WPA3, RADIUS, utenganisho wa VLAN, ngome na ugunduzi wa AP zisizoidhinishwa.",
    f5_title: "Usimamizi wa Maeneo Mengi", f5_desc: "Simamia matawi mengi kutoka akaunti moja na viwango tofauti vya ruhusa.",
    f6_title: "Programu za Simu", f6_desc: "Programu za iOS na Android kwa ufuatiliaji, arifa na mabadiliko ya haraka.",
    f7_title: "Takwimu za Kina", f7_desc: "Wateja wa moja kwa moja, matumizi ya kipimo data, ubora wa mawimbi na ripoti.",
    f8_title: "Bila Kufungwa na Chapa Moja", f8_desc: "Inafanya kazi na chapa nyingi za AP bila kulazimika kubadilisha vifaa vyote.",
    f9_title: "Msaada wa 24/7", f9_desc: "Timu ya Afrika Mashariki na wataalamu wa kimataifa kupitia WhatsApp, barua pepe na simu.",
    how_title: "Tayari kutumika kwa dakika chache", how_sub: "Usanidi rahisi. Matokeo imara.",
    how1_title: "Fungua akaunti", how1_desc: "Jisajili bure. Chagua wingu au pakua kidhibiti cha ndani.",
    how2_title: "Unganisha vifaa", how2_desc: "Elekeza access points zako kwa AetherLink na zitaonekana moja kwa moja.",
    how3_title: "Sanidi na utumie", how3_desc: "Weka SSID, usalama, lango la wageni na sera. Imekamilika.",
    pricing_title: "Bei rahisi na zilizo wazi", pricing_sub: "Anza bure. Kua kadri unavyohitaji.",
    plan_free: "Mwanzo", plan_free_desc: "Nzuri kwa nyumbani na ofisi ndogo",
    plan_pro: "Kitaalamu", plan_pro_desc: "Kwa biashara zinazokua",
    plan_ent: "Biashara Kubwa", plan_ent_desc: "Uwezo usio na kikomo",
    per_month: "/mwezi", popular: "MAARUFU ZAIDI",
    pf1: "Hadi Access Points 5", pf2: "Eneo 1", pf3: "Takwimu za msingi", pf4: "Msaada wa jamii", pf5: "Lango la wageni (la msingi)",
    pp1: "Hadi Access Points 50", pp2: "Maeneo 10", pp3: "Uboreshaji wa AI", pp4: "Takwimu na ripoti za kina", pp5: "Lango kamili + vocha", pp6: "Msaada wa haraka wa barua pepe", pp7: "Programu za simu",
    pe1: "Access Points zisizo na kikomo", pe2: "Maeneo yasiyo na kikomo", pe3: "Yote yaliyo katika Kitaalamu", pe4: "SSO / SAML", pe5: "API na webhooks", pe6: "Msaada maalum + WhatsApp", pe7: "Mkataba maalum (SLA)",
    btn_start: "Anza Bure", btn_choose: "Chagua Kitaalamu", btn_contact: "Wasiliana na Mauzo",
    how_pay_btn: "Jinsi ya kulipa (M-Pesa, Kadi na zaidi)", faq_title: "Maswali Yanayoulizwa Mara kwa Mara",
    cta_title: "Uko tayari kudhibiti WiFi yako?", cta_sub: "Jiunge na maelfu ya mitandao inayotumia AetherLink.",
    cta_btn1: "Anza Jaribio Bure", cta_btn2: "Njia za Malipo",
    footer_desc: "Mfumo kamili wa kusimamia WiFi kwa mitandao ya kisasa.",
    footer_product: "Bidhaa", footer_support: "Msaada", footer_legal: "Sheria",
    footer_privacy: "Sera ya Faragha", footer_terms: "Sheria na Masharti", footer_rights: "Haki zote zimehifadhiwa.",
    footer_made: "Imetengenezwa kwa Afrika Mashariki na dunia 🌍",
    pay_title: "Jinsi ya Kulipa", pay_intro: "Chagua njia inayokufaa. Tunapokea malipo ya ndani na ya kimataifa.",
    selected_plan: "Mpango uliochaguliwa:", pay_mpesa: "M-Pesa (Inapendekezwa)", pay_mpesa_sub: "Kenya, Tanzania na Afrika Mashariki",
    mpesa1: "Fungua menyu ya M-Pesa kwenye simu yako", mpesa2: "Chagua Lipa na M-Pesa → Pay Bill",
    mpesa3: "Namba ya Biashara: 400400", mpesa4: "Namba ya Akaunti: Barua pepe au simu yako",
    mpesa5: "Weka kiasi kinacholingana na mpango wako", mpesa6: "Weka PIN yako ya M-Pesa na uthibitishe",
    mpesa_note: "Baada ya malipo, tuma msimbo wa M-Pesa WhatsApp au barua pepe ili kuwasha mara moja.",
    pay_card: "Kadi ya Benki", pay_card_desc: "Malipo salama kupitia mfumo wetu. Huwashwa mara moja.", pay_card_btn: "Lipa kwa Kadi",
    pay_bank: "Uhamisho wa Benki", pay_bank_sub: "Kenya, Tanzania, Kimataifa",
    bank_name: "Benki:", bank_acc: "Jina la Akaunti:", bank_num: "Namba ya Akaunti:",
    pay_help_title: "Unahitaji msaada?",
    pay_help: "Tutumie ujumbe WhatsApp +254 700 000 000 au billing@aetherlink.example — tunawasha akaunti ndani ya dakika chache."
  }
};

const FAQS = {
  en: [
    { q: "Can I switch between cloud and on-premise?", a: "Yes. Configurations can be exported and migrated without replacing access points." },
    { q: "Do I need a card for the 14-day trial?", a: "No. Starter and trial access do not require a card upfront." },
    { q: "How does M-Pesa activation work?", a: "Pay via Pay Bill or STK Push; once the callback confirms payment, your plan activates automatically." }
  ],
  sw: [
    { q: "Naweza kuhama kati ya cloud na seva ya ndani?", a: "Ndiyo. Mipangilio inaweza kuhamishwa bila kubadilisha vifaa vya WiFi." },
    { q: "Nahitaji kadi kwa jaribio la siku 14?", a: "Hapana. Huna haja ya kadi kuanza." },
    { q: "Uwashaji wa M-Pesa unafanyikaje?", a: "Lipa kupitia Pay Bill au STK Push; uthibitisho ukifika mpango huwashwa kiotomatiki." }
  ]
};

const LEGAL_DOCS = {
  en: {
    privacy: { title: "Privacy Policy", paragraphs: ["AetherLink collects only the account, billing, and telemetry metadata required to operate managed WiFi controllers.", "Guest captive portal data is isolated per tenant and is never sold to third-party data brokers."] },
    terms: { title: "Terms of Service", paragraphs: ["Subscriptions renew monthly unless canceled before the next billing cycle.", "Operators are responsible for complying with local telecommunications and lawful-interception regulations."] }
  },
  sw: {
    privacy: { title: "Sera ya Faragha", paragraphs: ["AetherLink hukusanya taarifa za akaunti, malipo na ufuatiliaji wa mtandao zinazohitajika kuendesha huduma pekee.", "Taarifa za lango la wageni hutengwa kwa kila mteja na haziuzwi kwa wahusika wengine."] },
    terms: { title: "Sheria na Masharti", paragraphs: ["Usajili hujifanya upya kila mwezi isipokuwa ukisitishwa kabla ya mzunguko unaofuata.", "Wasimamizi wa mtandao wanawajibika kufuata sheria za mawasiliano za eneo husika."] }
  }
};

let currentLang = "en";
let selectedPlanLabel = "";
let mpesaPollTimer = null;

function getPlanKey() {
  const text = selectedPlanLabel.toLowerCase();
  if (text.includes("enterprise") || text.includes("biashara")) return "enterprise";
  if (text.includes("professional") || text.includes("kitaalamu")) return "pro";
  return "starter";
}

function setCardStatus(msg) {
  const status = document.getElementById("card-status");
  if (!status) return;
  status.textContent = msg;
  status.classList.remove("hidden");
}

function stopMpesaPolling() {
  if (mpesaPollTimer) {
    clearInterval(mpesaPollTimer);
    mpesaPollTimer = null;
  }
}

function applyTranslations() {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  document.documentElement.lang = currentLang === "sw" ? "sw" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (Object.prototype.hasOwnProperty.call(dict, key)) el.textContent = dict[key];
  });
}

function renderFaq() {
  const container = document.getElementById("faq-list");
  if (!container) return;
  const items = FAQS[currentLang] || FAQS.en;
  container.innerHTML = "";
  items.forEach((item, index) => {
    const details = document.createElement("details");
    details.className = "border border-zinc-800 rounded-xl p-4 bg-zinc-950 text-zinc-100";
    if (index === 0) details.open = true;
    const summary = document.createElement("summary");
    summary.className = "font-semibold text-white cursor-pointer";
    summary.textContent = item.q;
    const p = document.createElement("p");
    p.className = "mt-2 text-sm text-zinc-300 leading-relaxed";
    p.textContent = item.a;
    details.append(summary, p);
    container.appendChild(details);
  });
}

function setLang(lang) {
  currentLang = lang === "sw" ? "sw" : "en";
  const btnEn = document.getElementById("btn-en");
  const btnSw = document.getElementById("btn-sw");
  btnEn?.classList.toggle("active", currentLang === "en");
  btnSw?.classList.toggle("active", currentLang === "sw");
  btnEn?.setAttribute("aria-pressed", String(currentLang === "en"));
  btnSw?.setAttribute("aria-pressed", String(currentLang === "sw"));
  applyTranslations();
  renderFaq();
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function openPaymentModal() { openModal("payment-modal"); }
function closePaymentModal() { stopMpesaPolling(); closeModal("payment-modal"); }

function selectPlan(planName, priceText = "") {
  selectedPlanLabel = priceText ? `${planName} (${priceText})` : planName;
  const box = document.getElementById("selected-plan-box");
  const label = document.getElementById("selected-plan-name");
  if (box && label) {
    label.textContent = selectedPlanLabel;
    box.classList.remove("hidden");
  }
  const status = document.getElementById("card-status");
  if (status) status.classList.add("hidden");
  openPaymentModal();
}

async function handleCardCheckout() {
  const email = prompt("Enter your account email for billing:")?.trim();
  if (!email) return;

  setCardStatus(currentLang === "sw" ? "Inaandaa ukurasa salama wa malipo..." : "Creating secure checkout session...");
  try {
    const res = await fetch(`${API_BASE}/api/payments/card/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: getPlanKey(), email })
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || "Checkout failed");
    window.location.assign(data.url);
  } catch (err) {
    setCardStatus(err.message);
  }
}

async function triggerMpesaStkPush(phone, email) {
  const res = await fetch(`${API_BASE}/api/payments/mpesa/stk-push`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan: getPlanKey(), phone, email })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || data.errorMessage || "STK Push failed");
  return data;
}

async function startMpesaStkFlow(phone, email) {
  stopMpesaPolling();
  setCardStatus(currentLang === "sw" ? "Tunatuma ombi la PIN ya M-Pesa..." : "Sending M-Pesa PIN prompt to your phone...");

  const stkData = await triggerMpesaStkPush(phone, email);
  const checkoutRequestId = stkData.CheckoutRequestID;
  if (!checkoutRequestId) throw new Error(stkData.errorMessage || "Missing CheckoutRequestID");

  setCardStatus(currentLang === "sw" ? "Weka PIN ya M-Pesa kwenye simu. Tunasubiri..." : "Enter your M-Pesa PIN on your phone. Waiting for confirmation...");

  const startedAt = Date.now();
  const timeoutMs = 120_000;

  mpesaPollTimer = setInterval(async () => {
    if (Date.now() - startedAt > timeoutMs) {
      stopMpesaPolling();
      setCardStatus(currentLang === "sw" ? "Muda umeisha. Tuma msimbo wa M-Pesa kwa msaada." : "Timed out waiting for M-Pesa. Send your receipt code to support.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/payments/mpesa/status/${encodeURIComponent(checkoutRequestId)}`);
      if (!res.ok) return;
      const intent = await res.json();
      if (intent.status === "paid") {
        stopMpesaPolling();
        setCardStatus(currentLang === "sw" ? `Malipo yamethibitishwa (${intent.mpesa_receipt || "M-Pesa"}).` : `Payment confirmed (${intent.mpesa_receipt || "M-Pesa"}). Plan active.`);
      } else if (intent.status === "cancelled" || intent.status === "failed") {
        stopMpesaPolling();
        setCardStatus(intent.result_desc || "M-Pesa payment was not completed.");
      }
    } catch {
      // Keep polling on transient errors
    }
  }, 3000);
}

async function handleMpesaFormSubmit(event) {
  event.preventDefault();
  const phone = document.getElementById("mpesa-phone")?.value.trim();
  const email = document.getElementById("mpesa-email")?.value.trim();
  if (!phone) return;
  try {
    await startMpesaStkFlow(phone, email);
  } catch (err) {
    setCardStatus(err.message);
  }
}

function openLegalModal(docKey) {
  const docSet = LEGAL_DOCS[currentLang] || LEGAL_DOCS.en;
  const doc = docSet[docKey] || docSet.privacy;
  const titleEl = document.getElementById("legal-modal-title");
  const bodyEl = document.getElementById("legal-modal-body");
  if (!titleEl || !bodyEl) return;
  titleEl.textContent = doc.title;
  bodyEl.innerHTML = "";
  doc.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    bodyEl.appendChild(p);
  });
  openModal("legal-modal");
}

function closeLegalModal() { closeModal("legal-modal"); }

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePaymentModal();
    closeLegalModal();
  }
});

document.addEventListener("click", (e) => {
  if (e.target?.id === "payment-modal") closePaymentModal();
  if (e.target?.id === "legal-modal") closeLegalModal();
});

applyTranslations();
renderFaq();
