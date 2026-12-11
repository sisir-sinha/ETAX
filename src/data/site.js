/* ============================================================
   ETAX — default site content (build-time snapshot).

   This file is the *offline fallback* and the seed source for the
   CMS: the frontend reads live content from Supabase through
   src/stores/site.js, and falls back to these values when the API
   is unreachable or a collection is still empty.
   Images are served from /images (public/images).
   ============================================================ */
const IMG = "/images/";

export const site = {
  name: "ETAX",
  phone: "+880 1711-123456",
  email: "info@etax.com.bd",
  address: "House 12, Road 5, DOHS Baridhara, Dhaka 1212, Bangladesh",
  locationText: "DOHS Baridhara, Dhaka 1212, Bangladesh",
  hourNote: "Sat – Thu: 9.00 am – 6.00 pm",
  facebook: "",
  linkedin: "",
  twitter: "",
  youtube: "",
  homeSections: [
    { key: "hero", label: "Hero carousel", enabled: true },
    { key: "features", label: "Feature cards", enabled: true },
    { key: "whatWeDo", label: "What do we do?", enabled: true },
    { key: "services", label: "Our Services", enabled: true },
    { key: "stats", label: "Statistics band", enabled: true },
    { key: "projects", label: "Case studies", enabled: true },
    { key: "steps", label: "How it works", enabled: true },
    { key: "calculator", label: "Tax calculator", enabled: true },
    { key: "testimonials", label: "Testimonials", enabled: true },
    { key: "callback", label: "Callback form", enabled: true },
    { key: "news", label: "Latest news", enabled: true },
    { key: "partners", label: "Trusted companies", enabled: true },
  ],
  menuItems: [
    { key: "home", label: "Home", path: "/", enabled: true },
    { key: "about", label: "About Us", path: "/about", enabled: true },
    { key: "services", label: "Services", path: "/services", enabled: true },
    { key: "projects", label: "Case Studies", path: "/projects", enabled: true },
    { key: "team", label: "Our Team", path: "/team", enabled: true },
    { key: "blog", label: "News", path: "/blog", enabled: true },
    { key: "contact", label: "Contact", path: "/contact", enabled: true },
  ],
  whatDoEyebrow: "What do we do?",
  whatDoTitle: "Our Mission, Values and Motto",
  whatDoMotto: "File right. Pay right. Sleep well.",
  whatDoText: "Since 2001, ETAX has stood between Bangladeshi businesses and the anxiety of tax, VAT and audit season. Our chartered accountants and income-tax practitioners translate NBR circulars into plain decisions — so a notice from the tax office becomes a routine letter, not a crisis.",
  whatDoImage: "/images/about1.jpg",
  whatDoImageSecondary: "/images/about2.jpg",
  whatDoExperience: "25+",
  whatDoExperienceLabel: "YEARS OF EXPERIENCE",
  whatDoPoints: [
    "Every return reviewed by a senior before filing",
    "Fixed-fee retainers — no surprise bills",
    "One compliance calendar for TIN, VAT, RJSC & licences",
    "Bangla-first explanations, English reporting for HQ",
  ],
  whatDoButton: "About Us",
  whatDoButtonPath: "/about",
  servicesEyebrow: "Our Services",
  servicesTitle: "What We Bring To You",
  servicesText: "Six practices, one promise: your compliance handled end-to-end by named professionals.",
  statsTitle: "",
  testimonialsTitle: "What Our Clients Say?",
  testimonialsText: "Real words from factory owners, founders, doctors and NGOs who trust ETAX with their compliance.",
  newsEyebrow: "Latest News",
  newsTitle: "Our Latest News",
  newsText: "NBR updates and practical guides, written by the consultants who file for you.",
  newsCount: 3,
  trustedTitle: "Trusted by growing companies in Bangladesh",
  heroAutoplay: true,
  heroInterval: 6,
  heroShowControls: true,
  footerVisible: true,
  footerAbout: "Dhaka Based firm of chartered accountants, income-tax practitioners and VAT consultants — helping Bangladeshi businesses file right, pay right and grow with confidence since 2001.",
  footerServicesTitle: "Services",
  footerCompanyTitle: "Company",
  footerSubscribeTitle: "Subscribe",
  footerSubscribeText: "NBR circulars, tax deadlines and finance tips — once a month, no spam.",
  footerAddress: "House 12, Road 5, DOHS Baridhara, Dhaka 1212",
  footerCopyright: "ETAX Consultants Ltd. All rights reserved.",
  footerCompanyLinks: [
    { label: "About Us", path: "/about", enabled: true },
    { label: "Our Team", path: "/team", enabled: true },
    { label: "Case Studies", path: "/projects", enabled: true },
    { label: "Latest News", path: "/blog", enabled: true },
    { label: "Contact Us", path: "/contact", enabled: true },
    { label: "Request a Call Back", path: "/contact", enabled: true },
  ],
  footerLegalLinks: [
    { label: "Privacy Policy", path: "/about", enabled: true },
    { label: "Terms of Service", path: "/about", enabled: true },
  ],
  taxCategories: [
    { label: "General taxpayer", exemption: 400000 },
    { label: "Woman or age 65+", exemption: 450000 },
    { label: "Person with disability / third gender", exemption: 525000 },
    { label: "Gazetted freedom fighter / July warrior", exemption: 550000 },
  ],
  taxBrackets: [
    { label: "Next ৳300,000", limit: 300000, rate: 10 },
    { label: "Next ৳400,000", limit: 400000, rate: 15 },
    { label: "Next ৳500,000", limit: 500000, rate: 20 },
    { label: "Next ৳2,000,000", limit: 2000000, rate: 25 },
    { label: "Remaining balance", limit: 0, rate: 30 },
  ],
  taxRebateInvestmentRate: 15,
  taxRebateIncomeRate: 3,
  taxRebateCap: 1000000,
  taxRebateInvestmentRate2026: 10,
  taxRebateCap2026: 750000,
  taxMinimumDhaka: 5000,
  taxMinimumOtherCity: 5000,
  taxMinimumOutsideCity: 5000,
  taxMinimumNewTaxpayer: 1000,
  taxSurchargeBrackets: [
    { threshold: 40000000, rate: 10 },
    { threshold: 100000000, rate: 20 },
    { threshold: 200000000, rate: 30 },
    { threshold: 500000000, rate: 35 },
  ],
  taxSurchargeTriggerRate: 10,
  taxCalculatorNote: "Illustrative estimate based on the 2026–27 and 2027–28 schedules. Tax rules may change; confirm thresholds, surcharge and eligible rebate with current NBR guidance before filing.",
};

export const stats = [
  { icon: "fa-solid fa-users", value: 1250, suffix: "+", label: "Clients served across Bangladesh" },
  { icon: "fa-solid fa-file-circle-check", value: 4800, suffix: "+", label: "Tax & VAT returns filed" },
  { icon: "fa-solid fa-user-tie", value: 32, suffix: "", label: "Experts are working" },
  { icon: "fa-solid fa-award", value: 25, suffix: "", label: "Years of operation" },
];

export const heroSlides = [
  {
    img: IMG + "slide-home1.jpg",
    person: IMG + "man-slide.png",
    eyebrow: "We're ETAX",
    title: "Tax & Financial Consulting For Your Business",
    highlight: "Business",
    text: "From e-TIN to annual audit — we keep your company fully compliant with NBR, RJSC and Bangladesh Bank while you focus on growth.",
    ctaText: "Get Quote",
    secondaryText: "Our Services",
    secondaryPath: "/services",
  },
  {
    img: IMG + "slide-home2.jpg",
    person: IMG + "woman-slide.png",
    eyebrow: "We're ETAX",
    title: "Finance Focus, Road To Success",
    highlight: "Success",
    text: "Monthly VAT returns, withholding tax, payroll and bookkeeping handled by chartered accountants and income-tax practitioners.",
    ctaText: "Get Quote",
    secondaryText: "Our Services",
    secondaryPath: "/services",
  },
  {
    img: IMG + "bg-home1.jpg",
    person: IMG + "man-slide.png",
    eyebrow: "We're ETAX",
    title: "We Help You To Grow Your Business",
    highlight: "Business",
    text: "Starting a company? We handle RJSC incorporation, trade licence, BIN and bank account — end to end, in days not months.",
    ctaText: "Get Quote",
    secondaryText: "Our Services",
    secondaryPath: "/services",
  },
];

export const features = [
  { icon: "fa-solid fa-gem", title: "Quality Services", text: "Work reviewed by FCA partners before it ever reaches the tax office." },
  { icon: "fa-solid fa-lightbulb", title: "Valuable Ideas", text: "Legal tax planning that saves money — never shortcuts that create risk." },
  { icon: "fa-solid fa-wallet", title: "Budget Friendly", text: "Fixed monthly retainers from ৳5,000. No surprise bills, ever." },
  { icon: "fa-solid fa-headset", title: "Support 24/7", text: "Assessment notice at midnight? Message us — we actually reply." },
];

export const services = [
  {
    slug: "income-tax",
    icon: "fa-solid fa-file-invoice-dollar",
    img: IMG + "service1.jpg",
    title: "Income Tax Planning & Returns",
    short:
      "Personal and corporate tax returns, e-TIN, tax planning, assessment, appeal and tribunal support under the Income Tax Act 2023.",
    price: "৳3,000",
    deliverables: [
      "e-TIN registration & profile update",
      "Annual return preparation and e-filing",
      "Withholding (TDS) computation & challan",
      "Tax assessment, hearing & appeal support",
      "Advance tax planning to reduce legal liability",
      "PSR / return acknowledgement for bank & visa",
    ],
    bars: [
      ["Return accuracy", 99],
      ["On-time filing", 98],
      ["Assessment success", 92],
    ],
    faq: [
      ["When is the personal tax return deadline?", "For individuals the usual deadline is 30 November (Tax Day), announced each year by NBR. We file early to avoid the rush and interest."],
      ["Can you file for previous years?", "Yes. We regularise back-year returns, compute any interest/penalty and respond to NBR notices on your behalf."],
    ],
  },
  {
    slug: "vat-consultancy",
    icon: "fa-solid fa-receipt",
    img: IMG + "service2.jpg",
    title: "VAT Consultancy & Returns",
    short:
      "BIN registration, monthly Mushak 9.1 returns, input-output adjustment, VAT audit defence and rebate/refund claims.",
    price: "৳5,000 / month",
    deliverables: [
      "BIN (VAT) registration — central & unit",
      "Monthly Mushak 9.1 return preparation & filing",
      "Input tax credit & rebate management",
      "VAT Deducted at Source (VDS) handling",
      "Price declaration (Mushak 4.3) & registers",
      "VAT audit, hearing and appeal representation",
    ],
    bars: [
      ["Return accuracy", 98],
      ["Rebate recovery", 90],
      ["Audit defence", 94],
    ],
    faq: [
      ["What is the VAT return deadline?", "Mushak 9.1 must be filed online by the 15th of the following month. Late filing attracts a ৳10,000 fine plus 2% monthly interest — we never miss it."],
      ["Do small businesses need VAT registration?", "Businesses above the NBR turnover threshold, and many service providers regardless of turnover, must register. We check your position free of charge."],
    ],
  },
  {
    slug: "audit-assurance",
    icon: "fa-solid fa-shield-halved",
    img: IMG + "service3.jpg",
    title: "Audit & Assurance",
    short:
      "Statutory, internal and special audits by ICAB-registered chartered accountants — accepted by banks, RJSC and donors.",
    price: "৳25,000",
    deliverables: [
      "Statutory audit under Companies Act 1994",
      "Internal & management audit",
      "NGO / donor project audit (NGOAB format)",
      "Stock, receivable & special-purpose audit",
      "Bank-loan audit reports & projections",
      "RJSC annual return & audit filing",
    ],
    bars: [
      ["Report quality", 99],
      ["Bank acceptance", 100],
      ["Delivery speed", 93],
    ],
    faq: [
      ["How long does a statutory audit take?", "For a typical SME with ready books, 7–10 working days from receiving complete records to signed report."],
      ["Which banks accept your reports?", "Our partner CA firms are on the Bangladesh Bank / bank panels used by all major scheduled banks in Bangladesh."],
    ],
  },
  {
    slug: "company-formation",
    icon: "fa-solid fa-building",
    img: IMG + "service4.jpg",
    title: "Company Formation (RJSC)",
    short:
      "Private limited company incorporation, name clearance, MOA/AOA drafting, share transfer and RJSC annual compliance.",
    price: "৳15,000",
    deliverables: [
      "RJSC name clearance within 24 hours",
      "MOA & AOA drafting by company lawyers",
      "Certificate of Incorporation & Form XII",
      "e-TIN, trade licence & BIN bundle",
      "Bank account opening support",
      "Share transfer, director change & annual returns",
    ],
    bars: [
      ["Incorporation speed", 96],
      ["First-time approval", 99],
      ["Compliance follow-through", 95],
    ],
    faq: [
      ["How many directors are needed?", "A private limited company needs at least 2 directors and 2 shareholders (they can be the same people). One Person Company (OPC) is also possible."],
      ["How long does incorporation take?", "Typically 5–7 working days after name clearance, provided NID and documents are ready."],
    ],
  },
  {
    slug: "accounting-bookkeeping",
    icon: "fa-solid fa-calculator",
    img: IMG + "service5.jpg",
    title: "Accounting & Bookkeeping",
    short:
      "Outsourced monthly bookkeeping, payroll, inventory accounts and management reports in Tally, QuickBooks or Xero.",
    price: "৳8,000 / month",
    deliverables: [
      "Daily bookkeeping & ledger maintenance",
      "Monthly P&L, balance sheet & cash-flow",
      "Payroll, salary TDS & provident fund",
      "Accounts receivable / payable tracking",
      "Inventory & fixed-asset registers",
      "Year-end books ready for statutory audit",
    ],
    bars: [
      ["Book accuracy", 99],
      ["Report timeliness", 97],
      ["Cost vs in-house", 88],
    ],
    faq: [
      ["Which software do you use?", "TallyPrime, QuickBooks Online or Xero — or your existing ERP. Your data always belongs to you and is backed up daily."],
      ["Can you clean up old books?", "Yes, back-book reconstruction is one of our most requested services before audits and bank loans."],
    ],
  },
  {
    slug: "licences-compliance",
    icon: "fa-solid fa-stamp",
    img: IMG + "service6.jpg",
    title: "Licences & Compliance",
    short:
      "Trade licence, IRC/ERC, BSTI, fire licence, chamber membership, BOI/BIDA work permits and every renewal in between.",
    price: "৳4,000",
    deliverables: [
      "Trade licence — new & renewal (DNCC/DSCC & nationwide)",
      "Import/Export Registration Certificate (IRC/ERC)",
      "Chamber & trade-body membership (FBCCI, BGMEA…)",
      "Fire licence, BSTI & factory licence",
      "BIDA registration & expatriate work permit",
      "A single compliance calendar so nothing expires",
    ],
    bars: [
      ["Renewal on time", 100],
      ["Application success", 97],
      ["Client effort saved", 95],
    ],
    faq: [
      ["Do you work outside Dhaka?", "Yes — we file in Chattogram, Khulna, Sylhet, Rajshahi and district towns through our associate network."],
      ["Can you track all our licences?", "Every retainer client gets a compliance calendar with 30/15/7-day renewal alerts by SMS and email."],
    ],
  },
];

export const projects = [
  {
    slug: "rmg-vat-rebate",
    cat: "VAT",
    img: IMG + "case1.jpg",
    title: "RMG Exporter VAT Rebate Recovery",
    client: "Apparel exporter, Gazipur",
    sector: "Ready-made garments",
    date: "March 2026",
    place: "Gazipur",
    excerpt:
      "Recovered ৳1.4 crore of stuck input-VAT rebate for a knitwear exporter and rebuilt their Mushak registers.",
    result: [
      ["Rebate recovered", "৳1.4 crore"],
      ["Time to refund", "5 months"],
      ["Penalty avoided", "৳38 lakh"],
    ],
    gallery: [IMG + "case1.jpg", IMG + "case-slide1.jpg", IMG + "case-slide2.jpg"],
  },
  {
    slug: "startup-incorporation",
    cat: "Advisory",
    img: IMG + "case2.jpg",
    title: "Fintech Startup Incorporation & Funding Support",
    client: "Fintech startup, Dhaka",
    sector: "Financial technology",
    date: "January 2026",
    place: "Dhaka",
    excerpt:
      "RJSC incorporation, FDI share issuance and first statutory audit for a seed-stage fintech closing foreign investment.",
    result: [
      ["Incorporation", "6 working days"],
      ["FDI processed", "USD 250,000"],
      ["Licences bundled", "7"],
    ],
    gallery: [IMG + "case2.jpg", IMG + "case-slide3.jpg", IMG + "case-slide4.jpg"],
  },
  {
    slug: "corporate-tax-appeal",
    cat: "Tax",
    img: IMG + "case3.jpg",
    title: "Corporate Tax Appeal — Demand Reduced 71%",
    client: "Trading conglomerate",
    sector: "Import & trading",
    date: "November 2025",
    place: "Dhaka",
    excerpt:
      "Represented a trading house through assessment and first appeal, cutting an inflated tax demand by 71%.",
    result: [
      ["Demand reduced", "71%"],
      ["Tax saved", "৳82 lakh"],
      ["Hearings handled", "9"],
    ],
    gallery: [IMG + "case3.jpg", IMG + "case-slide2.jpg", IMG + "case-slide1.jpg"],
  },
  {
    slug: "ngo-audit",
    cat: "Audit",
    img: IMG + "case7.jpg",
    title: "NGO Donor Audit & NGOAB Clearance",
    client: "Development NGO",
    sector: "Non-profit / donor-funded",
    date: "September 2025",
    place: "Khulna",
    excerpt:
      "Multi-donor project audit in NGOAB format across 4 districts, delivered two weeks ahead of the donor deadline.",
    result: [
      ["Projects audited", "6"],
      ["Districts covered", "4"],
      ["Delivered early", "14 days"],
    ],
    gallery: [IMG + "case7.jpg", IMG + "case-slide4.jpg", IMG + "case-slide3.jpg"],
  },
  {
    slug: "restaurant-chain-vat",
    cat: "VAT",
    img: IMG + "case8.jpg",
    title: "Restaurant Chain VAT System Setup",
    client: "Restaurant chain (9 outlets)",
    sector: "Hospitality",
    date: "July 2025",
    place: "Dhaka & Chattogram",
    excerpt:
      "Central BIN, POS–Mushak integration and staff training for a 9-outlet restaurant chain facing repeated VAT fines.",
    result: [
      ["Outlets unified", "9"],
      ["Fines since setup", "0"],
      ["Monthly filing time", "−80%"],
    ],
    gallery: [IMG + "case8.jpg", IMG + "case-slide1.jpg", IMG + "case-slide4.jpg"],
  },
  {
    slug: "manufacturer-tax-planning",
    cat: "Tax",
    img: IMG + "case9.jpg",
    title: "Manufacturer Tax Planning & Payroll Restructure",
    client: "Light-engineering manufacturer",
    sector: "Manufacturing",
    date: "April 2025",
    place: "Narayanganj",
    excerpt:
      "Restructured payroll and depreciation policy to legally reduce effective tax rate while preparing books for bank financing.",
    result: [
      ["Effective tax rate", "27.5% → 21%"],
      ["Loan approved", "৳5 crore"],
      ["Employees on payroll", "140"],
    ],
    gallery: [IMG + "case9.jpg", IMG + "case-slide2.jpg", IMG + "case-slide3.jpg"],
  },
  {
    slug: "ecommerce-vat-setup",
    cat: "VAT",
    img: IMG + "service2.jpg",
    title: "E-commerce VAT & Online Sales Compliance Setup",
    client: "Online fashion retailer",
    sector: "E-commerce / retail",
    date: "February 2026",
    place: "Dhaka",
    excerpt:
      "BIN registration, marketplace sales reconciliation and automated Mushak 6.3 generation for a fast-growing online fashion brand selling on Facebook and its own website.",
    result: [
      ["Orders reconciled / month", "18,000+"],
      ["Input credit recovered", "৳14 lakh"],
      ["Return filing time", "3 days → 4 hrs"],
    ],
    gallery: [IMG + "service2.jpg", IMG + "case-slide2.jpg", IMG + "case-slide1.jpg"],
  },
  {
    slug: "pharma-internal-audit",
    cat: "Audit",
    img: IMG + "case-slide1.jpg",
    title: "Internal Audit System for a Pharmaceutical Distributor",
    client: "Medicine distributor, Uttara",
    sector: "Pharmaceutical distribution",
    date: "December 2025",
    place: "Dhaka",
    excerpt:
      "Designed a quarterly internal-audit cycle covering depot stock, expiry write-offs and sales-team receivables across 12 depots — shrinkage fell within two quarters.",
    result: [
      ["Depots covered", "12"],
      ["Stock shrinkage", "−64%"],
      ["Receivable days", "58 → 39"],
    ],
    gallery: [IMG + "case-slide1.jpg", IMG + "case-slide3.jpg", IMG + "case-slide4.jpg"],
  },
  {
    slug: "nrb-freelancer-tax",
    cat: "Tax",
    img: IMG + "service1.jpg",
    title: "NRB & Freelancer Tax Filing for 46 IT Professionals",
    client: "Freelancers & remote employees",
    sector: "IT / freelancing",
    date: "November 2025",
    place: "Dhaka & remote",
    excerpt:
      "Documented foreign-remittance income with SWIFT trails and marketplace statements, filed clean e-returns and secured PSR certificates for visas and bank loans.",
    result: [
      ["Returns filed", "46"],
      ["NBR notices raised", "0"],
      ["Avg. turnaround", "5 days"],
    ],
    gallery: [IMG + "service1.jpg", IMG + "case-slide4.jpg", IMG + "case-slide2.jpg"],
  },
  {
    slug: "sme-bank-loan-package",
    cat: "Advisory",
    img: IMG + "service8.jpg",
    title: "SME Bank Loan & Financial Projection Package",
    client: "Plastic products SME, Mirpur, Dhaka",
    sector: "SME manufacturing",
    date: "August 2025",
    place: "Dhaka",
    excerpt:
      "Cleaned up three years of back-books, built a 5-year projection model and prepared the complete bankable package that secured working-capital finance.",
    result: [
      ["Loan approved", "৳2.8 crore"],
      ["Back-books rebuilt", "3 years"],
      ["Approval time", "41 days"],
    ],
    gallery: [IMG + "service8.jpg", IMG + "case-slide3.jpg", IMG + "case-slide1.jpg"],
  },
  {
    slug: "electronics-retail-audit",
    cat: "Audit",
    img: IMG + "case-slide4.jpg",
    title: "Inventory & Receivable Audit for an Electronics Retailer",
    client: "Electronics retail chain (5 showrooms)",
    sector: "Consumer electronics retail",
    date: "May 2025",
    place: "Sylhet",
    excerpt:
      "Surprise stock counts and dealer-receivable confirmation across five showrooms uncovered ghost inventory and tightened credit control before the statutory audit.",
    result: [
      ["Showrooms audited", "5"],
      ["Ghost stock identified", "৳37 lakh"],
      ["Bad-debt provision cut", "−48%"],
    ],
    gallery: [IMG + "case-slide4.jpg", IMG + "case-slide1.jpg", IMG + "case-slide2.jpg"],
  },
  {
    slug: "family-business-restructure",
    cat: "Advisory",
    img: IMG + "whyus.jpg",
    title: "Family Business Succession & Share Restructuring",
    client: "Family-owned trading house",
    sector: "Trading & distribution",
    date: "January 2025",
    place: "Chattogram",
    excerpt:
      "Converted a 30-year-old proprietorship into a private limited company, structured second-generation shareholding and aligned TIN, VAT and bank mandates without a day's trading break.",
    result: [
      ["Conversion completed", "19 days"],
      ["Trading interruption", "0 days"],
      ["Family shareholders", "6"],
    ],
    gallery: [IMG + "whyus.jpg", IMG + "case-slide2.jpg", IMG + "case-slide3.jpg"],
  },
];

export const posts = [
  {
    slug: "tax-return-deadline-2026",
    cat: "Income Tax",
    img: IMG + "blog1.jpg",
    date: "12 October 2026",
    author: "Md. Rahimul Islam, FCA",
    read: "5 min read",
    title: "Personal Tax Return 2026: Deadline, Documents & Common Mistakes",
    excerpt:
      "Everything an individual taxpayer in Bangladesh needs before Tax Day — the document checklist, e-return steps and the five mistakes that trigger NBR notices.",
    body: [
      "For individual taxpayers, the annual return under the Income Tax Act 2023 is due by Tax Day — normally 30 November. Filing late now attracts interest at 2% per month plus a penalty, and the long-standing practice of blanket time extensions has largely ended. The safest approach is simple: prepare in October, file in November, relax in December.",
      "Before you start, gather your salary certificate or bank statement, investment proofs (DPS, sanchaypatra, life insurance, share market), rent receipts, loan statements and last year's acknowledgement. If you have sold land, a flat or shares during the year, keep the deed and bank trail ready — capital gains are where most mismatches appear.",
      "The NBR e-return portal has improved greatly, but it does not forgive arithmetic. The three errors we see most often are: forgetting withholding tax already deducted by the bank or employer, claiming investment rebate beyond the allowable ceiling, and a net-worth statement that does not agree with declared income. Each is an open invitation to an assessment notice.",
      "If this is your first return, or your income sources have changed — freelancing income from abroad, a new flat, a second job — one professional review costs far less than one appeal. ETAX files personal returns from ৳3,000, and every return is checked by a senior before submission.",
    ],
  },
  {
    slug: "vat-return-mushak-91",
    cat: "VAT",
    img: IMG + "blog2.jpg",
    date: "28 September 2026",
    author: "Farhana Ahmed",
    read: "6 min read",
    title: "Mushak 9.1 Without the Tears: A Monthly VAT Routine That Works",
    excerpt:
      "A simple weekly rhythm that keeps your purchase and sales registers, input credit and 15th-of-the-month filing painless.",
    body: [
      "Most VAT pain in Bangladesh is not caused by the rate — it is caused by the 14th of the month. Registers are updated in a panic, input credit is missed, and the Mushak 9.1 return is filed with fingers crossed. The fix is a routine, not heroics.",
      "Week one: post all purchase invoices (Mushak 6.3 received) and match them to goods-received notes. Week two: reconcile sales with your POS or invoice book and confirm VDS certificates from customers. Week three: check input credit eligibility — remember that credit is only available against proper tax invoices with your BIN printed. Week four: draft the return, review the carry-forward, and file by the 10th — five clear days before the deadline.",
      "Two habits save real money. First, never pay a supplier who cannot issue a proper Mushak 6.3; that 'cheaper' purchase costs you 15% in lost credit. Second, photograph every challan the day it is paid and store it by month. When the VAT audit comes — and it does — documentation speed decides the outcome.",
      "ETAX runs this exact routine for more than 180 businesses every month. If your 15th still feels like a fire drill, our VAT retainer starts at ৳5,000 per month.",
    ],
  },
  {
    slug: "private-limited-company-rjsc",
    cat: "Company Law",
    img: IMG + "blog3.jpg",
    date: "9 September 2026",
    author: "Tanvir Tanvir",
    read: "7 min read",
    title: "How to Register a Private Limited Company in Bangladesh (RJSC Guide)",
    excerpt:
      "Name clearance to Certificate of Incorporation in about a week — documents, government fees, and what to do in the first 30 days after.",
    body: [
      "A private limited company remains the most credible structure for doing business in Bangladesh: limited liability, easier bank loans, and the ability to bring in investors. Registration with RJSC is fully online and, with documents ready, takes five to seven working days.",
      "Step one is name clearance — propose two or three names and avoid restricted words. Step two: draft the Memorandum and Articles of Association; do not copy a template blindly, because your object clauses decide what the company may legally do and which licences you can obtain later. Step three: pay registration fees based on authorised capital, upload directors' NIDs and photos, and receive your Certificate of Incorporation.",
      "Incorporation is only the beginning. Within 30 days you should obtain the company e-TIN, trade licence, BIN (if applicable), open the bank account, deposit paid-up capital and collect Form XII and certified MOA/AOA copies. Calendar your first AGM and annual return from day one — RJSC late fees compound quietly.",
      "ETAX bundles the whole journey — RJSC, TIN, trade licence, BIN and bank support — from ৳15,000 plus government fees. One point of contact, no middlemen.",
    ],
  },
  {
    slug: "tds-withholding-tax-guide",
    cat: "Income Tax",
    img: IMG + "blog4.jpg",
    date: "21 August 2026",
    author: "Md. Rahimul Islam, FCA",
    read: "5 min read",
    title: "TDS in Practice: Withholding Tax Rates Every Accounts Team Should Know",
    excerpt:
      "Rent, salary, contractor bills, imports — who deducts, how much, and how to deposit TDS so employees and suppliers get proper credit.",
    body: [
      "Tax Deducted at Source now covers most business payments in Bangladesh, and the deducting company — not the payee — carries the compliance risk. Deduct too little and the expense can be disallowed; deposit late and interest runs at 2% per month.",
      "The everyday heads are salary, house rent, contractor and supplier bills, professional fees, commission and import-stage advance tax. Each has its own rate and code, and rates change with the Finance Act — which is why a printed chart from 2022 on the accounts-room wall is a liability, not a reference.",
      "Deposit through e-challan or A-challan within the prescribed time, issue withholding certificates promptly, and file the half-yearly withholding statement. Most importantly, reconcile: the TDS you deducted, deposited and reported must agree to the taka before the auditor arrives.",
      "Our retainer clients receive an updated TDS chart after every Finance Act plus a monthly reconciliation check. It is unglamorous work that quietly prevents crore-taka disallowances.",
    ],
  },
  {
    slug: "freelancer-tax-bangladesh",
    cat: "Income Tax",
    img: IMG + "blog2.jpg",
    date: "2 August 2026",
    author: "Nusrat Jahan",
    read: "4 min read",
    title: "Freelancers & Remote Workers: Tax on Foreign Income Explained",
    excerpt:
      "IT freelancing income, the 10% source tax on inward remittance, exemption conditions and how to keep your SWIFT copies audit-proof.",
    body: [
      "Bangladesh's freelancers and remote employees earn in dollars but file in taka — and the rules sit at the junction of tax law and foreign-exchange regulation. Income from genuine IT-enabled services exported from Bangladesh has enjoyed tax exemption, subject to conditions and valid documentation.",
      "Two documents matter most: the SWIFT / MT copy showing the remittance came for service export, and your contracts or marketplace statements proving what the money was for. Route income through banking channels, keep a simple invoice register, and your position is defensible. Cash-out through unofficial channels is where exemption claims collapse.",
      "Banks may deduct 10% source tax on certain inward remittances; whether it applies — and whether you can claim it back as advance tax — depends on the service category. This is assessed case by case, and the first return sets the tone for every year after.",
      "ETAX prepares freelancer returns with a documentation pack designed for exactly these questions. Bring six months of statements; the first consultation is free.",
    ],
  },
  {
    slug: "audit-preparation-checklist",
    cat: "Audit",
    img: IMG + "blog1.jpg",
    date: "15 July 2026",
    author: "Kazi Shahriar, ACA",
    read: "6 min read",
    title: "Statutory Audit Season: A 15-Point Preparation Checklist",
    excerpt:
      "Hand your auditor a clean trial balance, these 15 documents, and watch audit fees and management-letter points fall.",
    body: [
      "Auditors do not create mess; they discover it. Companies that prepare finish faster, pay less and receive cleaner management letters — which matters when the same report goes to the bank.",
      "Start with the trial balance agreed to last year's audited figures. Then line up: bank statements and reconciliations for every account, sales and purchase registers tied to VAT returns, TDS challans and statements, fixed-asset register, inventory count sheets signed on the final day, loan statements, board minutes, RJSC filings and all material contracts.",
      "The three schedules that cause most delay are receivables ageing, related-party transactions and director loan/current accounts. Prepare them before the audit team arrives, not after the query list lands.",
      "ETAX's audit-support service gets your books audit-ready in two to three weeks — and our partner CA firms consistently price prepared clients lower. Preparation literally pays.",
    ],
  },
];

export const team = [
  {
    img: IMG + "team1.jpg",
    name: "Md. Rahimul Islam, FCA",
    role: "Managing Partner",
    bio: "Fellow of ICAB with 22 years in corporate tax and audit. Leads ETAX's appeal and tribunal practice and has represented clients in 300+ assessments.",
  },
  {
    img: IMG + "team2.jpg",
    name: "Farhana Ahmed",
    role: "Head of VAT",
    bio: "Former VAT consultant to three RMG groups. Specialist in rebate recovery, central registration and Mushak system design for multi-unit businesses.",
  },
  {
    img: IMG + "team3.jpg",
    name: "Tanvir Tanvir",
    role: "Head of Company Affairs",
    bio: "Company-law practitioner who has incorporated 600+ private limited companies and handles FDI, share transfers and RJSC compliance.",
  },
  {
    img: IMG + "team4.jpg",
    name: "Nusrat Jahan",
    role: "Senior Tax Consultant",
    bio: "Personal-tax specialist for executives, doctors, freelancers and non-resident Bangladeshis. Known for turning back-year filing chaos into clean records.",
  },
  {
    img: IMG + "team5.jpg",
    name: "Kazi Shahriar, ACA",
    role: "Audit Manager",
    bio: "Associate of ICAB leading statutory and donor audits for manufacturing, trading and NGO clients across four divisions.",
  },
  {
    img: IMG + "team6.jpg",
    name: "Sharmin Akter",
    role: "Accounting Services Lead",
    bio: "Runs outsourced bookkeeping for 90+ SMEs on TallyPrime and QuickBooks. Obsessed with month-end closes that actually close on time.",
  },
  {
    img: IMG + "team7.jpg",
    name: "Ariful Ariful Hoque",
    role: "Licensing & Compliance Officer",
    bio: "The person who knows every counter at RJSC, CCI&E and both city corporations. Maintains compliance calendars for 200+ clients.",
  },
  {
    img: IMG + "team8.jpg",
    name: "Priya Das",
    role: "Client Relations Manager",
    bio: "First voice most clients hear. Coordinates deadlines, document collection and the 24/7 support desk that clients write testimonials about.",
  },
];

export const testimonials = [
  {
    img: IMG + "avatar1.png",
    name: "Engr. Mahmudul Hasan Mahmudul Hasan",
    role: "Managing Director, knitwear exporter — Gazipur",
    text: "ETAX recovered VAT rebate that had been stuck for three years. Their Mushak discipline changed how our factory accounts work. I recommend them to every exporter I know.",
  },
  {
    img: IMG + "avatar2.png",
    name: "Sharmin Rahman",
    role: "Founder, fintech startup — Dhaka",
    text: "Company formed, foreign investment processed and first audit signed without me visiting a single government office. As a founder, that time back was priceless.",
  },
  {
    img: IMG + "avatar3.png",
    name: "Col. (Retd.) Syed Nazmul Islam",
    role: "Restaurant chain owner",
    text: "Nine outlets, one BIN, zero fines since 2025. Earlier we paid penalties almost every quarter. Their monthly routine simply works.",
  },
  {
    img: IMG + "avatar4.png",
    name: "Dr. Rezwana Karim",
    role: "Consultant physician",
    text: "They regularised four years of my personal returns and answered the assessment notice so well I never had to appear. Polite, precise, and they explain everything in plain Bangla.",
  },
  {
    img: IMG + "avatar5.png",
    name: "Mr. David Lee",
    role: "Country Manager, trading company — Korea",
    text: "Reliable English reporting, correct TDS every month, and our HQ auditors in Seoul accepted their packs without a single query. Rare in this market.",
  },
  {
    img: IMG + "avatar6.png",
    name: "Ms. Halima Khatun",
    role: "Executive Director, development NGO",
    text: "Multi-donor audit delivered early, in perfect NGOAB format, across four districts. Our donors renewed funding partly on the strength of that financial credibility.",
  },
];

// Reuse existing client testimonial portraits and copy for the trust-card strip.
// Each client card can be edited independently in Dashboard → Content → Trusted clients.
export const partners = testimonials.map((item) => ({
  name: item.name,
  role: item.role,
  description: item.text.length > 150 ? `${item.text.slice(0, 147).trimEnd()}…` : item.text,
  image: item.img,
}));

export const steps = [
  {
    img: IMG + "step1.jpg",
    no: "01",
    title: "Free Consultation",
    text: "We meet (office, phone or Zoom), review your current position and quote a fixed fee — no obligation.",
  },
  {
    img: IMG + "step2.jpg",
    no: "02",
    title: "Documents & Filing",
    text: "Send documents by email, WhatsApp or courier. Our team prepares, a senior reviews, then we file.",
  },
  {
    img: IMG + "step3.jpg",
    no: "03",
    title: "Delivery & Support",
    text: "You receive acknowledgements and a compliance calendar. Notices afterwards? We handle them.",
  },
];

export const offices = [
  {
    icon: "fa-solid fa-building",
    title: "Dhaka — Head Office",
    address: "House 12, Road 5, DOHS Baridhara, Dhaka 1212",
    phone: "+880 1711-123456",
    email: "info@etax.com.bd",
  },
  {
    icon: "fa-solid fa-anchor",
    title: "Chattogram Office",
    address: "Finlay House (3rd Floor), Agrabad C/A, Chattogram 4100",
    phone: "+880 1819-654321",
    email: "ctg@etax.com.bd",
  },
  {
    icon: "fa-solid fa-mountain-city",
    title: "Sylhet Office",
    address: "Jatarpur Point, Sylhet 3100",
    phone: "+880 1912-345678",
    email: "sylhet@etax.com.bd",
  },
];

export const homeIntro = [
  {
    slug: "what-do-we-do",
    title: site.whatDoTitle,
    whatDoEyebrow: site.whatDoEyebrow,
    whatDoTitle: site.whatDoTitle,
    whatDoMotto: site.whatDoMotto,
    whatDoText: site.whatDoText,
    whatDoImage: site.whatDoImage,
    whatDoImageSecondary: site.whatDoImageSecondary,
    whatDoExperience: site.whatDoExperience,
    whatDoExperienceLabel: site.whatDoExperienceLabel,
    whatDoPoints: [...site.whatDoPoints],
    whatDoButton: site.whatDoButton,
    whatDoButtonPath: site.whatDoButtonPath,
  },
];

export const taxCalculator = [
  {
    slug: "personal-income-tax",
    title: "Personal Income Tax Calculator",
    taxCategories: JSON.parse(JSON.stringify(site.taxCategories)),
    taxBrackets: JSON.parse(JSON.stringify(site.taxBrackets)),
    taxRebateInvestmentRate: site.taxRebateInvestmentRate,
    taxRebateIncomeRate: site.taxRebateIncomeRate,
    taxRebateCap: site.taxRebateCap,
    taxRebateInvestmentRate2026: site.taxRebateInvestmentRate2026,
    taxRebateCap2026: site.taxRebateCap2026,
    taxMinimumDhaka: site.taxMinimumDhaka,
    taxMinimumOtherCity: site.taxMinimumOtherCity,
    taxMinimumOutsideCity: site.taxMinimumOutsideCity,
    taxMinimumNewTaxpayer: site.taxMinimumNewTaxpayer,
    taxSurchargeBrackets: JSON.parse(JSON.stringify(site.taxSurchargeBrackets)),
    taxSurchargeTriggerRate: site.taxSurchargeTriggerRate,
    taxCalculatorNote: site.taxCalculatorNote,
  },
];

export const projectCategories = ["All", "Tax", "VAT", "Audit", "Advisory"];

/* ---------------- Collections exposed to the CMS ----------------
   Key = `content.collection` value. `slug` drives the unique key,
   `title` the list label; the whole object is stored in `data`. */
export const collections = {
  heroSlides: { label: "Hero slides", slugField: "eyebrow", items: heroSlides },
  homeIntro: { label: "What do we do?", slugField: "slug", items: homeIntro },
  taxCalculator: { label: "Income tax calculator", slugField: "slug", items: taxCalculator },
  features: { label: "Feature cards", slugField: "title", items: features },
  services: { label: "Services", slugField: "slug", items: services },
  projects: { label: "Case studies", slugField: "slug", items: projects },
  posts: { label: "Latest News", slugField: "slug", items: posts },
  team: { label: "Team members", slugField: "name", items: team },
  testimonials: { label: "Testimonials", slugField: "name", items: testimonials },
  steps: { label: "Process steps", slugField: "title", items: steps },
  offices: { label: "Offices", slugField: "title", items: offices },
  stats: { label: "Statistics", slugField: "label", items: stats },
  partners: { label: "Trusted clients", slugField: "name", items: partners },
};

export const defaultCategories = projectCategories;
export const defaultSettings = site;
