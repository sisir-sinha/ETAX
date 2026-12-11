-- ============================================================================
-- ETAX CMS — homepage, navigation, footer and calculator defaults
--
-- These controls use the existing site_settings JSONB row and generic content
-- collections; no privileged browser key or new table is needed. Existing
-- administrator-edited settings always win over these initial defaults.
-- ============================================================================

insert into public.site_settings (id, data)
values (
  1,
  $settings${
    "locationText": "DOHS Baridhara, Dhaka 1212, Bangladesh",
    "hourNote": "Sat – Thu: 9.00 am – 6.00 pm",
    "homeSections": [
      {"key":"hero","label":"Hero carousel","enabled":true},
      {"key":"features","label":"Feature cards","enabled":true},
      {"key":"whatWeDo","label":"What do we do?","enabled":true},
      {"key":"services","label":"Our Services","enabled":true},
      {"key":"stats","label":"Statistics band","enabled":true},
      {"key":"projects","label":"Case studies","enabled":true},
      {"key":"steps","label":"How it works","enabled":true},
      {"key":"calculator","label":"Tax calculator","enabled":true},
      {"key":"testimonials","label":"Testimonials","enabled":true},
      {"key":"callback","label":"Callback form","enabled":true},
      {"key":"news","label":"Latest news","enabled":true},
      {"key":"partners","label":"Trusted companies","enabled":true}
    ],
    "menuItems": [
      {"key":"home","label":"Home","path":"/","enabled":true},
      {"key":"about","label":"About Us","path":"/about","enabled":true},
      {"key":"services","label":"Services","path":"/services","enabled":true},
      {"key":"projects","label":"Case Studies","path":"/projects","enabled":true},
      {"key":"team","label":"Our Team","path":"/team","enabled":true},
      {"key":"blog","label":"News","path":"/blog","enabled":true},
      {"key":"contact","label":"Contact","path":"/contact","enabled":true}
    ],
    "whatDoEyebrow":"What do we do?",
    "whatDoTitle":"Our Mission, Values and Motto",
    "whatDoMotto":"File right. Pay right. Sleep well.",
    "whatDoText":"Since 2001, ETAX has stood between Bangladeshi businesses and the anxiety of tax, VAT and audit season. Our chartered accountants and income-tax practitioners translate NBR circulars into plain decisions — so a notice from the tax office becomes a routine letter, not a crisis.",
    "whatDoImage":"/images/about1.jpg",
    "whatDoImageSecondary":"/images/about2.jpg",
    "whatDoExperience":"25+",
    "whatDoExperienceLabel":"YEARS OF EXPERIENCE",
    "whatDoPoints":[
      "Every return reviewed by a senior before filing",
      "Fixed-fee retainers — no surprise bills",
      "One compliance calendar for TIN, VAT, RJSC & licences",
      "Bangla-first explanations, English reporting for HQ"
    ],
    "whatDoButton":"About Us",
    "whatDoButtonPath":"/about",
    "servicesEyebrow":"Our Services",
    "servicesTitle":"What We Bring To You",
    "servicesText":"Six practices, one promise: your compliance handled end-to-end by named professionals.",
    "testimonialsTitle":"What Our Clients Say?",
    "testimonialsText":"Real words from factory owners, founders, doctors and NGOs who trust ETAX with their compliance.",
    "newsEyebrow":"Latest News",
    "newsTitle":"Our Latest News",
    "newsText":"NBR updates and practical guides, written by the consultants who file for you.",
    "newsCount":3,
    "trustedTitle":"Trusted by growing companies in Bangladesh",
    "heroAutoplay":true,
    "heroInterval":6,
    "heroShowControls":true,
    "footerVisible":true,
    "footerAbout":"Dhaka Based firm of chartered accountants, income-tax practitioners and VAT consultants — helping Bangladeshi businesses file right, pay right and grow with confidence since 2001.",
    "footerServicesTitle":"Services",
    "footerCompanyTitle":"Company",
    "footerSubscribeTitle":"Subscribe",
    "footerSubscribeText":"NBR circulars, tax deadlines and finance tips — once a month, no spam.",
    "footerAddress":"House 12, Road 5, DOHS Baridhara, Dhaka 1212",
    "footerCopyright":"ETAX Consultants Ltd. All rights reserved.",
    "footerCompanyLinks":[
      {"label":"About Us","path":"/about","enabled":true},
      {"label":"Our Team","path":"/team","enabled":true},
      {"label":"Case Studies","path":"/projects","enabled":true},
      {"label":"Latest News","path":"/blog","enabled":true},
      {"label":"Contact Us","path":"/contact","enabled":true},
      {"label":"Request a Call Back","path":"/contact","enabled":true}
    ],
    "footerLegalLinks":[
      {"label":"Privacy Policy","path":"/about","enabled":true},
      {"label":"Terms of Service","path":"/about","enabled":true}
    ],
    "taxCategories":[
      {"label":"General","exemption":350000},
      {"label":"Woman / Senior citizen 65+","exemption":400000},
      {"label":"Third gender / Person with disability","exemption":475000},
      {"label":"Gazetted freedom fighter","exemption":500000}
    ],
    "taxBrackets":[
      {"label":"Next slab","limit":100000,"rate":5},
      {"label":"Next slab","limit":300000,"rate":10},
      {"label":"Next slab","limit":400000,"rate":15},
      {"label":"Next slab","limit":500000,"rate":20},
      {"label":"Remaining balance","limit":0,"rate":25}
    ],
    "taxRebateInvestmentRate":15,
    "taxRebateIncomeRate":3,
    "taxRebateCap":1000000,
    "taxMinimumDhaka":5000,
    "taxCalculatorNote":"Illustrative slabs only. Tax rules change with each Finance Act and minimum tax may apply — book a free consultation for an exact computation."
  }$settings$::jsonb
)
on conflict (id) do update
  set data = excluded.data || public.site_settings.data,
      updated_at = now();
