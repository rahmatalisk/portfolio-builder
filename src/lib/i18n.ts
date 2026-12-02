/**
 * Bangla / English text.
 *
 * Two plain objects with the same shape. TypeScript checks that the Bangla
 * dictionary has every key the English one has, so nothing can be forgotten.
 *
 * Where the language comes from:
 *  - App pages (landing, sidebar, menus): the visitor's choice, saved in the
 *    "lang" cookie by the language toggle.
 *  - Public portfolios: the OWNER's choice (Design tab), because the titles
 *    should match the language their content is written in.
 */
export const LANGUAGES = ["en", "bn"] as const;
export type Lang = (typeof LANGUAGES)[number];

export const LANG_COOKIE = "lang";

const en = {
  langName: "English",
  nav: {
    overview: "Overview",
    editor: "Editor",
    analytics: "Analytics",
    messages: "Messages",
    testimonials: "Testimonials",
    blog: "Blog",
    settings: "Settings",
    admin: "Admin panel",
  },
  menu: {
    signedIn: "Signed in",
    signedInAdmin: "Signed in as admin",
    account: "Account settings",
    light: "Light mode",
    dark: "Dark mode",
    logout: "Log out",
  },
  landing: {
    login: "Log in",
    create: "Create portfolio",
    dashboard: "Open dashboard",
    skip: "Skip to content",
    navTemplates: "Templates",
    navFeatures: "Features",
    navFaq: "FAQ",
    heroTitle: "Build your portfolio tonight. Share it tomorrow.",
    heroBody:
      "Add your projects, skills and experience, pick one of three templates, and publish it at /u/yourname. Free, in English or বাংলা.",
    heroCta: "Create your portfolio",
    stepsTitle: "From sign-up to shared link",
    steps: [
      { title: "Sign up", detail: "Email, Google or GitHub. Takes under a minute." },
      { title: "Fill in your sections", detail: "Import repos from GitHub and let AI polish your bio." },
      { title: "Publish and share", detail: "Get /u/yourname, a QR code and a resume PDF." },
    ],
    templatesTitle: "Three templates, one click apart",
    templatesBody: "Same content, three looks. Switch any time, in light or dark, with your own accent colour.",
    navPortfolios: "Portfolios",
    portfoliosTitle: "Portfolios built here",
    portfoliosBody: "Real pages from people who made theirs with Portfolio Builder. Open one to see what yours could look like.",
    portfoliosView: "View portfolio",
    featuresTitle: "Everything a student portfolio needs, and nothing to pay for",
    features: [
      { group: "Build", items: ["Editor with live preview", "Drag sections into any order", "Import projects from GitHub", "AI help for bio and project text"] },
      { group: "Share", items: ["Public page with share image", "QR code for your link", "Download as resume PDF", "Simple Markdown blog"] },
      { group: "Grow", items: ["Views, clicks and devices", "Contact form straight to email", "Testimonials you approve first", "Completeness score with tips"] },
    ],
    faqTitle: "Questions students ask",
    faq: [
      { q: "Is it really free?", a: "Yes. Every service behind it (MongoDB Atlas, Resend, Cloudinary, Gemini, Vercel) runs on a free plan, and there is no paid tier." },
      { q: "Do I need to know coding?", a: "No. You fill in forms and see your page update as you type. Developers can import projects straight from GitHub." },
      { q: "Can I write my portfolio in Bangla?", a: "Yes. Write your content in Bangla and switch the section titles to বাংলা in the Design tab. The AI helper can write in Bangla too." },
      { q: "Who can see my portfolio?", a: "Nobody, until you press Publish. You can also make it private at any time, and unpublish it in one click." },
    ],
    ctaTitle: "/u/yourname",
    ctaBody: "Claim your link now. Your portfolio stays a private draft until you publish it.",
    navTeam: "Team",
    teamTitle: "Meet Group A",
    teamBody: "We built Portfolio Builder together at the University of South Asia.",
    credit: "A project by Group A, University of South Asia.",
    builtWith: "Built with Next.js, MongoDB Atlas and free tiers only.",
    previewTemplate: "Template",
    previewAccent: "Accent colour",
  },
  sections: {
    about: "About",
    skills: "Skills",
    experience: "Experience",
    projects: "Projects",
    education: "Education",
    certificates: "Certificates",
    testimonials: "Testimonials",
    blog: "Blog",
    contact: "Contact",
  },
  portfolio: {
    details: "Details",
    liveSite: "Live site",
    code: "Code",
    viewCertificate: "View certificate",
    contactIntro: "Want to work together or just say hello? Send a message below.",
    yourName: "Your name",
    yourEmail: "Your email",
    message: "Message",
    messagePlaceholder: "Hi! I saw your projects and…",
    send: "Send message",
    sending: "Sending…",
    sentTitle: "Message sent",
    sentBody: "Thanks for writing. You will get a reply by email.",
    formOnlyLive: "The form works on your published page.",
    downloadResume: "Download resume (PDF)",
    madeWith: "Made with",
    allPosts: "All posts",
    readPost: "Read post",
    backToPortfolio: "Back to portfolio",
    noPosts: "No posts yet.",
    getInTouch: "Get in touch",
    viewWork: "View my work",
    menu: "Menu",
    sectionsLabel: "Sections",
    backToTop: "Back to top",
    rights: "All rights reserved",
    explore: "Explore",
    connect: "Connect",
    letsTalk: "Let's work together",
    letsTalkBody: "Have a project, an internship or just a question? My inbox is open.",
    emailMe: "Email me",
  },
};

export type Dictionary = typeof en;

const bn: Dictionary = {
  langName: "বাংলা",
  nav: {
    overview: "সারসংক্ষেপ",
    editor: "এডিটর",
    analytics: "পরিসংখ্যান",
    messages: "বার্তা",
    testimonials: "প্রশংসাপত্র",
    blog: "ব্লগ",
    settings: "সেটিংস",
    admin: "অ্যাডমিন প্যানেল",
  },
  menu: {
    signedIn: "লগ ইন করা আছে",
    signedInAdmin: "অ্যাডমিন হিসেবে লগ ইন",
    account: "অ্যাকাউন্ট সেটিংস",
    light: "লাইট মোড",
    dark: "ডার্ক মোড",
    logout: "লগ আউট",
  },
  landing: {
    login: "লগ ইন",
    create: "পোর্টফোলিও বানান",
    dashboard: "ড্যাশবোর্ড খুলুন",
    skip: "মূল অংশে যান",
    navTemplates: "টেমপ্লেট",
    navFeatures: "ফিচার",
    navFaq: "প্রশ্নোত্তর",
    heroTitle: "আজ রাতেই পোর্টফোলিও বানান। কাল থেকেই শেয়ার করুন।",
    heroBody:
      "আপনার প্রজেক্ট, দক্ষতা আর অভিজ্ঞতা যোগ করুন, তিনটি টেমপ্লেটের একটি বেছে নিন, তারপর /u/yourname ঠিকানায় প্রকাশ করুন। সম্পূর্ণ ফ্রি, বাংলা বা ইংরেজিতে।",
    heroCta: "পোর্টফোলিও বানানো শুরু করুন",
    stepsTitle: "সাইন আপ থেকে শেয়ার করা লিংক পর্যন্ত",
    steps: [
      { title: "সাইন আপ করুন", detail: "ইমেইল, গুগল বা গিটহাব দিয়ে। এক মিনিটও লাগে না।" },
      { title: "তথ্য দিন", detail: "গিটহাব থেকে প্রজেক্ট আনুন, AI দিয়ে বায়ো সুন্দর করুন।" },
      { title: "প্রকাশ ও শেয়ার করুন", detail: "পাবেন /u/yourname লিংক, QR কোড আর রেজিউমে PDF।" },
    ],
    templatesTitle: "তিনটি টেমপ্লেট, এক ক্লিকেই বদল",
    templatesBody: "একই তথ্য, তিন রকম চেহারা। যেকোনো সময় বদলান, লাইট বা ডার্ক মোডে, নিজের পছন্দের রঙে।",
    navPortfolios: "পোর্টফোলিও",
    portfoliosTitle: "এখানে তৈরি পোর্টফোলিও",
    portfoliosBody: "যারা Portfolio Builder দিয়ে নিজের পেজ বানিয়েছেন, তাদের আসল পেজ। একটি খুলে দেখুন আপনারটা কেমন হতে পারে।",
    portfoliosView: "পোর্টফোলিও দেখুন",
    featuresTitle: "একজন শিক্ষার্থীর পোর্টফোলিওতে যা যা লাগে, কোনো খরচ ছাড়াই",
    features: [
      { group: "বানান", items: ["লাইভ প্রিভিউসহ এডিটর", "ড্র্যাগ করে সেকশনের ক্রম বদল", "গিটহাব থেকে প্রজেক্ট আনা", "বায়ো ও প্রজেক্ট লিখতে AI সহায়তা"] },
      { group: "শেয়ার করুন", items: ["শেয়ার ইমেজসহ পাবলিক পেজ", "লিংকের QR কোড", "রেজিউমে PDF ডাউনলোড", "সহজ মার্কডাউন ব্লগ"] },
      { group: "এগিয়ে যান", items: ["ভিউ, ক্লিক ও ডিভাইসের হিসাব", "কন্টাক্ট ফর্ম থেকে সরাসরি ইমেইল", "আপনার অনুমোদিত প্রশংসাপত্র", "টিপসসহ সম্পূর্ণতার স্কোর"] },
    ],
    faqTitle: "শিক্ষার্থীদের সাধারণ প্রশ্ন",
    faq: [
      { q: "এটা কি সত্যিই ফ্রি?", a: "হ্যাঁ। পেছনের সব সার্ভিস (MongoDB Atlas, Resend, Cloudinary, Gemini, Vercel) ফ্রি প্ল্যানে চলে, কোনো পেইড প্ল্যান নেই।" },
      { q: "কোডিং জানা লাগবে?", a: "না। শুধু ফর্ম পূরণ করবেন, লেখার সাথে সাথে পেজ বদলাতে দেখবেন। ডেভেলপাররা গিটহাব থেকে সরাসরি প্রজেক্ট আনতে পারবেন।" },
      { q: "বাংলায় পোর্টফোলিও লেখা যাবে?", a: "যাবে। বাংলায় লিখুন, আর ডিজাইন ট্যাবে সেকশনের শিরোনাম বাংলা করে দিন। AI সহায়কও বাংলায় লিখতে পারে।" },
      { q: "আমার পোর্টফোলিও কে দেখতে পাবে?", a: "Publish চাপার আগে কেউ না। যেকোনো সময় প্রাইভেট করতে পারবেন, এক ক্লিকে আনপাবলিশও করা যায়।" },
    ],
    ctaTitle: "/u/yourname",
    ctaBody: "এখনই আপনার লিংক নিন। প্রকাশ না করা পর্যন্ত পোর্টফোলিও আপনার কাছেই থাকবে।",
    navTeam: "টিম",
    teamTitle: "আমরা গ্রুপ এ",
    teamBody: "ইউনিভার্সিটি অব সাউথ এশিয়াতে আমরা সবাই মিলে Portfolio Builder বানিয়েছি।",
    credit: "গ্রুপ এ-র প্রজেক্ট, ইউনিভার্সিটি অব সাউথ এশিয়া।",
    builtWith: "Next.js, MongoDB Atlas আর শুধু ফ্রি সার্ভিস দিয়ে তৈরি।",
    previewTemplate: "টেমপ্লেট",
    previewAccent: "রঙ",
  },
  sections: {
    about: "পরিচিতি",
    skills: "দক্ষতা",
    experience: "অভিজ্ঞতা",
    projects: "প্রজেক্ট",
    education: "শিক্ষা",
    certificates: "সার্টিফিকেট",
    testimonials: "প্রশংসাপত্র",
    blog: "ব্লগ",
    contact: "যোগাযোগ",
  },
  portfolio: {
    details: "তথ্য",
    liveSite: "লাইভ সাইট",
    code: "কোড",
    viewCertificate: "সার্টিফিকেট দেখুন",
    contactIntro: "একসাথে কাজ করতে চান, নাকি শুধু হ্যালো বলবেন? নিচে বার্তা পাঠান।",
    yourName: "আপনার নাম",
    yourEmail: "আপনার ইমেইল",
    message: "বার্তা",
    messagePlaceholder: "হ্যালো! আপনার প্রজেক্টগুলো দেখলাম…",
    send: "বার্তা পাঠান",
    sending: "পাঠানো হচ্ছে…",
    sentTitle: "বার্তা পাঠানো হয়েছে",
    sentBody: "লেখার জন্য ধন্যবাদ। ইমেইলে উত্তর পাবেন।",
    formOnlyLive: "প্রকাশিত পেজে ফর্মটি কাজ করবে।",
    downloadResume: "রেজিউমে ডাউনলোড (PDF)",
    madeWith: "তৈরি হয়েছে",
    allPosts: "সব লেখা",
    readPost: "পড়ুন",
    backToPortfolio: "পোর্টফোলিওতে ফিরুন",
    noPosts: "এখনো কোনো লেখা নেই।",
    getInTouch: "যোগাযোগ করুন",
    viewWork: "আমার কাজ দেখুন",
    menu: "মেনু",
    sectionsLabel: "সেকশন",
    backToTop: "উপরে যান",
    rights: "সর্বস্বত্ব সংরক্ষিত",
    explore: "দেখুন",
    connect: "সংযোগ",
    letsTalk: "চলুন একসাথে কাজ করি",
    letsTalkBody: "কোনো প্রজেক্ট, ইন্টার্নশিপ বা শুধু একটা প্রশ্ন আছে? আমার ইনবক্স খোলা।",
    emailMe: "ইমেইল করুন",
  },
};

const DICTIONARIES: Record<Lang, Dictionary> = { en, bn };

export function getDictionary(lang: Lang) {
  return DICTIONARIES[lang] ?? en;
}

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "bn";
}
