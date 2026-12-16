# -*- coding: utf-8 -*-
"""All page copy for growfiiy.com. Plain facts only: founded 2022, India-based,
serves India's tier 1 and tier 2 cities and clients abroad, no prices shown."""

SITE = "https://growfiiy.com"
PHONE = "+91 6200954509"
PHONE_TEL = "+916200954509"
EMAIL = "info@growfiiy.com"
WA = "https://wa.me/916200954509"
FOUNDED = "2022"
ACCESS_KEY = "fe1016ed-736e-44eb-ac82-09f4c1a625aa"
UPDATED = "2026-12-13"
ASSET_V = "20261216c"
GTM_ID = "GTM-TQMRKVSM"          # e.g. "GTM-ABC1234": set this to switch Tag Manager on for every page
GTM_ID_ADS = "GTM-5MJRVNPC"      # second container created by Google Ads signup (Dec 2026); set to "" to remove
CLARITY_ID = ""                  # Microsoft Clarity (ztlp2kqi6r) now loads from Tag Manager GTM-TQMRKVSM; set the ID here only if it is removed there
GSC_VERIFY = "Q0pUHkeCNHtzM2xPjrT3PjGMXBNdUgScnH5F4fcLS4s"      # Search Console HTML-tag token, only if not verifying by DNS

GROUPS = [
    ("build", "Build", "Websites, stores and apps, coded to load fast and rank."),
    ("grow", "Grow", "Search traffic and paid traffic that turns into enquiries."),
    ("measure", "Measure", "Tracking you can trust, so every decision has data behind it."),
]

SERVICES = [
 dict(
  slug="website-development", group="build", icon="l:browser", name="Website Development",
  short="Business websites on WordPress or custom code",
  title="Website Development Company in India | Growfiiy",
  desc="Website development for Indian and international businesses: WordPress or custom-coded sites, mobile-first, fast and SEO-ready from launch. Get a free audit.",
  h1="Website development for businesses that want enquiries",
  lead="We design and build business websites on WordPress or custom code (HTML, CSS, JavaScript or Next.js). Every site launches mobile-first, fast, with on-page SEO, GA4 and Search Console already in place.",
  q="What a website development company does",
  a="A website development company plans, designs, codes and launches your website, then makes sure search engines can read it. At Growfiiy that covers page structure, design, development, speed, on-page SEO, forms, WhatsApp and call buttons, analytics and the handover, so the site is ready to bring in enquiries from the first day.",
  included=["Page plan and sitemap based on what your customers search for","Custom design, no bought theme dressed up as new","WordPress, or hand-coded HTML/CSS/JS or Next.js","Mobile-first layouts tested on real phone sizes","Speed work for Core Web Vitals: image compression, caching, lean code","On-page SEO: titles, meta descriptions, headings, schema markup","Contact forms, WhatsApp and click-to-call buttons","GA4, Google Tag Manager and Search Console set up before launch"],
  fit=[("Service businesses","Clinics, consultants, coaching institutes, real estate, manufacturers and B2B firms that need a site people trust and contact."),
       ("Businesses replacing an old site","Slow, dated or hard-to-edit websites rebuilt with redirects in place, so existing Google rankings are kept."),
       ("New brands","A first website with a clear structure that can grow into more pages, a blog or a store later.")],
  steps=[("Discovery","We learn what you sell, who buys and which searches matter."),("Sitemap and wireframes","Every page and section is agreed before design starts."),("Design","Desktop and mobile designs for your review."),("Development","Built, tested on phones and checked for speed."),("Launch","Go live with redirects, sitemap submission and tracking.")],
  tools=["wordpress","html5","css","javascript","nextjs","figma","cloudflare","pagespeed"],
  timeline="A WordPress website usually takes 5 to 10 working days. A custom-coded website usually takes 14 to 21 working days. The exact timeline is written into your proposal.",
  faqs=[("How long does it take to build a website?","A WordPress website usually takes 5 to 10 working days once content is ready. A custom-coded website usually takes 14 to 21 working days. Larger sites are planned in phases, and the timeline is confirmed in writing before work starts."),
        ("Should I choose WordPress or a custom-coded website?","Choose WordPress if your team will edit pages and publish blog posts often. Choose a custom-coded site (HTML, CSS, JavaScript or Next.js) if you want full design control and the fastest possible loading. We recommend one after the free audit, based on how you will use the site."),
        ("Will my new website be SEO-friendly?","Yes. Every site we build ships with a clean heading structure, unique titles and meta descriptions, schema markup, an XML sitemap, fast loading and mobile-first layouts. Ongoing ranking work, such as content and links, is part of our separate SEO service."),
        ("Will I lose my Google rankings if I redesign my website?","Not if the move is planned. We map every old URL to its new page with 301 redirects, keep the pages that already rank, and submit the new sitemap in Search Console on launch day."),
        ("What is not included in a website project?","Domain registration, hosting, paid plugins, platform subscriptions and stock photography are paid directly by you, so the accounts stay in your name. Everything included is listed in your written proposal.")],
  related=["landing-page-development","seo","google-search-console"], visual="browser"),

 dict(
  slug="landing-page-development", group="build", icon="l:layout", name="Landing Page Development",
  short="Single pages for ads, launches and offers",
  title="Landing Page Development Services | Growfiiy",
  desc="High-converting landing pages for Google Ads, Meta Ads and product launches. Hand-coded, fast on mobile, with forms, WhatsApp and conversion tracking set up.",
  h1="Landing pages built for paid traffic",
  lead="A landing page has one job: turn a visitor from an ad or campaign into a lead. We hand-code landing pages that load fast on mobile data, match the ad's promise and track every form fill and WhatsApp click.",
  q="What a landing page is",
  a="A landing page is a single web page built for one campaign and one action, such as booking a call, requesting a quote or downloading a brochure. Unlike a homepage, it removes menus and distractions, matches the ad that sent the visitor and is measured by its conversion rate.",
  included=["One clear offer and one main action per page","Copy structure written around the ad and the search intent","Hand-coded HTML, CSS and JavaScript, no heavy page builder","Fast loading on 4G mobile connections","Lead forms with validation, plus WhatsApp and call buttons","Thank-you page and conversion events in GA4 and Google Ads","Form leads sent to your email, sheet or CRM","Variants for A/B testing when traffic allows"],
  fit=[("Google Ads campaigns","Pages that match each ad group's keywords, which helps Quality Score and cost per click."),
       ("Launches and offers","A product launch, admission season, property launch or limited offer that needs its own page."),
       ("Lead generation","Real estate, education, healthcare and B2B services collecting enquiries from ads.")],
  steps=[("Brief","Offer, audience, traffic source and the one action you want."),("Wireframe and copy","Section order and headlines agreed first."),("Build","Hand-coded, responsive and fast."),("Tracking","Form, call and WhatsApp clicks recorded as conversions."),("Launch and test","Live with the ad, then improved using real data.")],
  tools=["html5","css","javascript","gtm","ga4","gads","cloudflare"],
  timeline=None,
  faqs=[("What is the difference between a landing page and a website?","A website has many pages for many visitors and purposes. A landing page is one page for one campaign and one action. If you run ads, sending traffic to a focused landing page usually turns more clicks into leads than sending it to your homepage."),
        ("Can you connect the landing page form to my CRM?","Yes. Form leads can go to your email, a Google Sheet or a CRM that accepts webhooks or an API. We test the connection with real submissions before the page goes live."),
        ("Do you track conversions on landing pages?","Yes. Every landing page we build records form submissions, WhatsApp clicks and call clicks as conversions in GA4 and, if you run ads, in Google Ads, using Google Tag Manager."),
        ("Why hand-code instead of using a page builder?","Page builders add scripts that slow pages down on mobile. A hand-coded page loads faster, which helps both conversion rate and Google Ads Quality Score.")],
  related=["google-ads","ga4-setup","website-development"], visual="landing"),

 dict(
  slug="seo", group="grow", icon="l:search", name="SEO Services",
  short="Technical, on-page, local and content SEO",
  title="SEO Services in India for Growing Businesses | Growfiiy",
  desc="SEO services for businesses in India and abroad: technical, on-page and local SEO, content, links and AI search visibility. Monthly reports and clear timelines.",
  h1="SEO services that grow organic enquiries",
  lead="We fix what stops Google from understanding your site, then build the pages and authority that earn rankings for the searches your buyers make. Each month you get a plain-language report of the work done and the movement seen.",
  q="What SEO is",
  a="SEO (search engine optimisation) is the work of making a website easy for search engines to crawl, understand and trust, so it appears for the searches your customers make. It covers technical health, on-page content, local listings and links from other sites. Results build over months, not days.",
  included=["Technical audit: crawling, indexing, speed, Core Web Vitals, mobile","Keyword research mapped to pages, by buying intent","On-page optimisation: titles, headings, content, internal links","Schema markup for your business, services and FAQs","Local SEO and Google Business Profile optimisation","Content plan and new pages for searches you are missing","Link building through outreach and genuine mentions","Answer-ready content for Google AI Overviews and AI assistants"],
  fit=[("Local businesses","Clinics, schools, showrooms and service firms that want to appear in Google Maps and 'near me' searches in their city."),
       ("Multi-city and national brands","Businesses serving several Indian cities that need a structure of location and service pages."),
       ("Exporters and international clients","Sites targeting the US, UK, UAE or Australia from India, with hreflang and country targeting where needed.")],
  steps=[("Audit","Technical crawl, rankings, competitors and Search Console data."),("Strategy","Keywords mapped to pages, with a priority order."),("Fix","Technical and on-page issues resolved first."),("Build","New content, local signals and links each month."),("Report","Monthly report with rankings, traffic and next steps.")],
  tools=["gsc","ga4","google","pagespeed","lighthouse","looker","wordpress"],
  timeline="SEO usually takes three to six months to show meaningful movement. Competitive keywords take longer.",
  faqs=[("How long does SEO take to show results?","Most websites see meaningful movement in three to six months. Technical fixes can show sooner, while competitive keywords can take a year. We report progress every month so you can see the work and the trend."),
        ("Can you guarantee first-page rankings on Google?","No. Nobody controls Google's rankings, and agencies that guarantee positions are a warning sign. We commit to the work in your plan, explain why each task matters and report the results every month."),
        ("What is local SEO?","Local SEO helps a business appear when people nearby search for its service, including the Google Maps results. It combines Google Business Profile optimisation, consistent business details across the web, reviews and location-focused pages."),
        ("Do you optimise for AI search like ChatGPT and Google AI Overviews?","Yes. We structure pages so AI systems can quote them: clear answers near the top, FAQ and organisation schema, consistent business details and content that states facts plainly. This is part of our standard on-page work."),
        ("Do you work with clients outside India?","Yes. We work with clients in the US, UK, UAE, Australia and other countries, and we set up international targeting such as hreflang when a site serves more than one country or language.")],
  related=["google-search-console","ga4-setup","website-development"], visual="serp"),

 dict(
  slug="web-application-development", group="build", icon="l:code", name="Web Application Development",
  short="Portals, dashboards, booking systems and SaaS",
  title="Web Application Development Company | Growfiiy",
  desc="Custom web application development: customer portals, admin dashboards, booking systems, marketplaces and SaaS products, built secure and easy to use.",
  h1="Web application development for portals, dashboards and SaaS",
  lead="When a website is not enough, you need software that runs in the browser. We build custom web applications with user accounts, roles, dashboards, payments and integrations, planned in phases so you can launch early and grow.",
  q="What a web application is",
  a="A web application is software that runs in a web browser, where users log in and get work done: booking an appointment, managing orders, tracking a shipment or viewing reports. Unlike a website, which mainly shows information, a web app stores data, handles accounts and changes based on what each user does.",
  included=["Requirement workshops and a written scope","User flows and clickable prototypes before coding","Front end in React or Next.js","Back end and APIs in Node.js, PHP or Laravel","Databases such as MySQL, PostgreSQL or Firebase","Login, user roles and admin dashboards","Payment gateway, email, SMS and WhatsApp integrations","Security basics, backups, documentation and handover"],
  fit=[("Customer portals","Clients log in to see orders, invoices, documents or progress."),
       ("Internal tools","Dashboards and admin panels that replace spreadsheets and manual work."),
       ("Startups and SaaS","A first version (MVP) of a product, built to test with real users and grow.")],
  steps=[("Scope","Features, users and priorities written down."),("Prototype","Clickable screens to test the flow."),("Build in sprints","Working software reviewed every sprint."),("Test","Functional, security and device testing."),("Launch and support","Deployment, monitoring and improvements.")],
  tools=["react","nextjs","typescript","nodejs","php","laravel","mysql","postgresql","firebase"],
  timeline="Web applications are planned in phases. The first working version and every later phase are scheduled in your proposal.",
  faqs=[("What is the difference between a website and a web application?","A website mainly presents information, such as your services and contact details. A web application lets users log in and do things, such as book, buy, upload, manage records or see reports. Web apps need databases, accounts and more testing."),
        ("Which technology do you use for web apps?","Usually React or Next.js on the front end, with Node.js or PHP (Laravel) on the back end and MySQL, PostgreSQL or Firebase for data. We choose based on your features, budget and who will maintain the app later."),
        ("Can you build an MVP for my startup?","Yes. We help you choose the smallest set of features worth launching, build that first version and plan the next phases from real user feedback."),
        ("Who owns the source code?","Ownership terms are written into your proposal before work starts. The code, hosting and third-party accounts are set up so your business can keep running the app.")],
  related=["app-development","website-development","google-search-console"], visual="dash"),

 dict(
  slug="app-development", group="build", icon="l:phone", name="App Development",
  short="Android and iOS apps",
  title="Mobile App Development Company in India | Growfiiy",
  desc="Android and iOS app development for businesses and startups: Flutter or React Native apps, native builds, admin panels and Play Store and App Store launch.",
  h1="Android and iOS app development",
  lead="We plan, design and build mobile apps for Android and iOS, usually from one cross-platform codebase so you launch on both stores sooner. Every app comes with an admin panel and help publishing on the Play Store and App Store.",
  q="How a mobile app is built",
  a="A mobile app is built in stages: defining the features and users, designing the screens, developing the app and its back end, testing on real Android and iOS devices, and publishing to the Google Play Store and Apple App Store. Cross-platform tools such as Flutter let one codebase run on both platforms.",
  included=["Feature list and user flows agreed in writing","App design for Android and iOS screen sizes","Cross-platform development with Flutter or React Native","Native Kotlin or Swift when the app needs it","Back end, APIs and an admin panel","Login, payments, maps and push notifications","Testing on real devices","Play Store and App Store submission support"],
  fit=[("Customer apps","Ordering, booking, loyalty and service request apps for your customers."),
       ("Business apps","Field staff, sales teams and delivery apps that connect to your systems."),
       ("Startups","A first version of your app idea, ready for real users and investors.")],
  steps=[("Discovery","Users, features and the first release defined."),("Design","Screens and flows for Android and iOS."),("Development","App, back end and admin panel built in sprints."),("Testing","Real devices, edge cases and store rules."),("Launch","Store listings, submission and release.")],
  tools=["flutter","react","android","apple","kotlin","swift","firebase","nodejs","figma"],
  timeline="Apps are planned in phases. The scope and schedule of the first release are confirmed in your proposal.",
  faqs=[("Should I build a native app or a cross-platform app?","Most business apps work well as cross-platform apps built with Flutter or React Native, which means one codebase for Android and iOS and a faster launch. Native Kotlin or Swift makes sense when an app depends heavily on device hardware or platform-specific features."),
        ("Do you publish the app on the Play Store and App Store?","Yes. We prepare the store listings and handle the technical submission. The developer accounts are created in your business's name, since Google and Apple require the owner to hold them."),
        ("Do I need a website as well as an app?","Usually yes. Most people discover a business through Google search first, so a website with a landing page for the app helps people find it, trust it and install it."),
        ("Can you add features after launch?","Yes. Apps are planned in phases. After the first release, new features are scoped and added based on what users do and ask for.")],
  related=["web-application-development","website-development","landing-page-development"], visual="phone"),

 dict(
  slug="shopify-development", group="build", icon="shopify", name="Shopify Store Development",
  short="Shopify stores for product brands",
  title="Shopify Store Development Services | Growfiiy",
  desc="Shopify store development for D2C and product brands: store setup, theme customisation, payments, shipping, apps, speed and SEO for products and collections.",
  h1="Shopify store development for product brands",
  lead="We set up and customise Shopify stores that are easy to manage and quick to buy from on a phone. Payments, shipping, taxes, product structure and store SEO are configured before launch.",
  q="Why stores are built on Shopify",
  a="Shopify is a hosted e-commerce platform, so security, hosting and checkout are handled for you. It suits product brands that want to manage products, orders and inventory themselves, accept payments through Indian and international gateways, and grow without maintaining servers.",
  included=["Store setup, theme selection and customisation","Product, variant and collection structure","Payment gateway, shipping and tax configuration","Mobile-first product and checkout experience","Apps for reviews, WhatsApp, COD and subscriptions where needed","Store speed review and image optimisation","SEO for products and collections, plus schema markup","GA4 e-commerce tracking and Search Console"],
  fit=[("D2C brands","Fashion, beauty, food, home and wellness brands selling direct to customers."),
       ("Brands moving platforms","Stores moving from WooCommerce or another platform, with redirects to keep rankings."),
       ("International sellers","Indian brands selling abroad with multiple currencies and markets.")],
  steps=[("Plan","Catalogue, payments, shipping and apps listed."),("Design","Theme customised to your brand."),("Build","Products, collections and settings configured."),("Test","Test orders, payments and mobile checkout."),("Launch","Go live with tracking and SEO in place.")],
  tools=["shopify","ga4","gtm","gsc","figma","javascript"],
  timeline="A Shopify store usually takes 10 to 14 working days. Larger catalogues with integrations take 3 to 5 weeks.",
  faqs=[("How long does it take to build a Shopify store?","A standard Shopify store usually takes 10 to 14 working days once products and content are ready. Larger catalogues with custom features and integrations usually take 3 to 5 weeks."),
        ("Can you move my store from WooCommerce to Shopify?","Yes. We move products, customers and order history where the platforms allow, and set up 301 redirects from old URLs so search rankings carry over."),
        ("Which payment gateways can be used in India?","Shopify Payments, Razorpay, PayU, Cashfree and other gateways that support Shopify can be connected. We help you choose based on your business type and the payment methods your customers use."),
        ("Is the Shopify subscription included?","No. The Shopify plan, paid apps and paid themes are billed by Shopify and the app makers directly to your account.")],
  related=["seo","ga4-setup","google-ads"], visual="store"),

 dict(
  slug="ga4-setup", group="measure", icon="ga4", name="GA4 Setup",
  short="Google Analytics 4 configured properly",
  title="GA4 Setup & Configuration Services | Growfiiy",
  desc="GA4 setup and audit: key events, conversions, e-commerce tracking, consent mode and clear reports, so you know which marketing brings in customers.",
  h1="GA4 setup that tracks the actions that matter",
  lead="Installing Google Analytics takes minutes. Setting it up so it answers business questions takes planning. We configure GA4 to record your real conversions, from form fills and calls to purchases, and build reports your team can read at a glance.",
  q="What GA4 is",
  a="GA4 (Google Analytics 4) is Google's current analytics platform. It measures how people find and use your website or app as events, such as page views, clicks, form submissions and purchases. Set up correctly, it shows which channels, campaigns and pages bring leads and sales.",
  included=["Measurement plan: which actions count as conversions","GA4 property and data streams for web and app","Key events for forms, calls, WhatsApp clicks and downloads","E-commerce tracking for products, carts and purchases","Consent mode and data retention settings","Cross-domain and subdomain tracking","Links to Google Ads, Search Console and BigQuery","Looker Studio report for your team"],
  fit=[("Businesses running ads","See which campaigns produce leads, not just clicks."),
       ("E-commerce stores","Full purchase tracking from product view to order."),
       ("Sites with broken tracking","Audits of old or duplicated setups, fixed and documented.")],
  steps=[("Audit","Check the current tracking and data quality."),("Plan","Agree the events and conversions to record."),("Implement","Configure GA4, usually through Tag Manager."),("Verify","Test every event in DebugView."),("Report","Hand over a dashboard and documentation.")],
  tools=["ga4","gtm","looker","gads","gsc","shopify","wordpress"],
  timeline=None,
  faqs=[("What is the difference between GA4 and Universal Analytics?","Universal Analytics was Google's previous analytics platform, which stopped processing data in 2023. GA4 replaced it with an event-based model that tracks websites and apps together and supports privacy features such as consent mode."),
        ("Do I need Google Tag Manager to use GA4?","No, but it helps. GA4 can be installed with a single code snippet, yet Google Tag Manager makes it far easier to add and change event tracking later without editing your website's code."),
        ("What are key events in GA4?","Key events are the actions you mark as important for your business, such as a form submission, a phone call click or a purchase. GA4 reports them as conversions, and you can import them into Google Ads to measure campaigns."),
        ("Can you fix my existing GA4 setup?","Yes. We audit the current property, remove duplicate or broken tags, set up the missing events and document what each one measures.")],
  related=["google-tag-manager","google-search-console","google-ads"], visual="ga4"),

 dict(
  slug="google-tag-manager", group="measure", icon="gtm", name="Google Tag Manager Setup",
  short="Clean GTM containers and event tracking",
  title="Google Tag Manager Setup Services | Growfiiy",
  desc="Google Tag Manager setup and clean-up: GA4 and Google Ads tags, conversion tracking, Meta Pixel and consent mode, tested and documented for your team.",
  h1="Google Tag Manager setup, done cleanly",
  lead="Google Tag Manager lets you manage every tracking tag on your website from one place, without editing code each time. We build tidy GTM containers with clear naming, tested triggers and documentation, so tracking keeps working as your site changes.",
  q="What Google Tag Manager is",
  a="Google Tag Manager (GTM) is a free tool from Google that holds the tracking codes on your website, such as GA4, Google Ads conversion tags and other pixels. You install one GTM snippet once, then add, edit and test tags from the GTM dashboard without changing the site's code.",
  included=["GTM container installed on website and checkout","GA4 configuration and event tags","Google Ads conversion and remarketing tags","Meta Pixel and other platform tags if you use them","Triggers for forms, clicks, scrolls and video","Data layer setup with your developer or ours","Consent mode integration with your cookie banner","Naming conventions, folders and documentation"],
  fit=[("Marketing teams","Add or change tracking without waiting for a developer."),
       ("Sites with messy tracking","Hard-coded tags removed and moved into one clean container."),
       ("Advertisers","Reliable conversion data for Google Ads bidding.")],
  steps=[("Audit","List every tag and script on the site."),("Plan","Decide tags, triggers and variables."),("Build","Configure the container with clear names."),("Test","Preview mode and Tag Assistant checks."),("Publish","Versioned release with documentation.")],
  tools=["gtm","ga4","gads","looker","wordpress","shopify","javascript"],
  timeline=None,
  faqs=[("What is the difference between GA4 and Google Tag Manager?","GA4 is the analytics platform that stores and reports your data. Google Tag Manager is the delivery tool that sends data to GA4 and other platforms. GTM decides what is tracked and when; GA4 is where you read the results."),
        ("Will Google Tag Manager slow down my website?","GTM itself is light. Slowness comes from the tags placed inside it. We keep containers lean, remove unused tags and load non-essential scripts only after consent or user interaction."),
        ("Can you set up conversion tracking for Google Ads with GTM?","Yes. We set up Google Ads conversion tags and enhanced conversions through GTM, test them, and confirm the conversions appear in your Google Ads account."),
        ("Do you document the setup?","Yes. You receive a short document listing every tag, trigger and conversion, so your team or a future agency can understand the container.")],
  related=["ga4-setup","google-ads","landing-page-development"], visual="gtm"),

 dict(
  slug="google-search-console", group="measure", icon="gsc", name="Search Console Setup",
  short="Search Console setup and optimisation",
  title="Google Search Console Setup & Optimization | Growfiiy",
  desc="Search Console setup and optimisation: domain verification, sitemaps, indexing fixes, Core Web Vitals, structured data and monthly search query insights.",
  h1="Google Search Console setup and optimisation",
  lead="Search Console is Google's direct line to you about your website. We verify your domain, submit sitemaps, fix indexing and page experience issues, and turn the search data into a list of pages to improve.",
  q="What Google Search Console is",
  a="Google Search Console is a free tool from Google that shows how your website performs in Google Search. It reports the searches that show your pages, clicks and positions, which pages are indexed, Core Web Vitals, structured data errors and security issues, and lets you submit sitemaps and request indexing.",
  included=["Domain property verification through DNS","XML sitemap creation and submission","Page indexing report review and fixes","Core Web Vitals and mobile usability fixes","Structured data and rich result checks","Removal of duplicate and low-value URLs from the index","Links to GA4 and Google Ads","Monthly query report: which pages to improve next"],
  fit=[("New websites","Get pages discovered and indexed correctly from launch."),
       ("Sites losing traffic","Find the indexing, speed or penalty issue behind the drop."),
       ("Content-heavy sites","Spot pages ranking on page two that need a push.")],
  steps=[("Verify","Domain property set up through DNS."),("Submit","Sitemaps and key pages sent to Google."),("Diagnose","Indexing, speed and schema issues listed."),("Fix","Issues resolved and validated in Search Console."),("Monitor","Monthly review of queries and coverage.")],
  tools=["gsc","ga4","pagespeed","lighthouse","cloudflare","google"],
  timeline=None,
  faqs=[("How do I add my website to Google Search Console?","Sign in to Search Console, add a Domain property, and verify ownership by adding a TXT record at your domain provider. Then submit your XML sitemap. We do this for you and check that Google can crawl every important page."),
        ("Why are my pages not indexed by Google?","Common reasons are a noindex tag, a robots.txt block, duplicate content with a different canonical page, thin content, or a new site Google has not crawled yet. Search Console's page indexing report shows the reason for each URL."),
        ("Is Google Search Console the same as Google Analytics?","No. Search Console shows how your site appears in Google Search before people click. GA4 shows what people do on your site after they arrive. Used together, they show the full path from search to enquiry."),
        ("How long does Google take to index a new website?","It can take from a few days to a few weeks. Submitting a sitemap, linking new pages from existing ones and requesting indexing for key URLs in Search Console helps Google find them sooner.")],
  related=["seo","ga4-setup","website-development"], visual="gsc"),

 dict(
  slug="google-ads", group="grow", icon="gads", name="Google Ads Management",
  short="Search, Performance Max and YouTube ads",
  title="Google Ads Management Services in India | Growfiiy",
  desc="Google Ads management for leads and sales: Search, Performance Max, Shopping and YouTube campaigns with conversion tracking and clear monthly reports.",
  h1="Google Ads management focused on leads and sales",
  lead="Google Ads works when three things line up: the right searches, a page that matches the ad, and conversion tracking you can trust. We build all three, then manage bids, keywords and ads every week.",
  q="How Google Ads works",
  a="Google Ads is Google's advertising platform. You bid on searches and audiences, and your ad appears on Google Search, YouTube, Gmail and partner sites. You pay when someone clicks. The cost and position depend on your bid and Quality Score, which is based on ad relevance, expected click-through rate and landing page experience.",
  included=["Account audit or new account structure","Keyword research with negative keyword lists","Search, Performance Max, Shopping and YouTube campaigns","Ad copy, assets and extensions","Conversion tracking through GA4 and Tag Manager","Landing page recommendations or new pages","Weekly bid, keyword and search term management","Monthly report on leads, cost per lead and next steps"],
  fit=[("Lead generation","Real estate, education, healthcare, legal and B2B services."),
       ("E-commerce","Shopping and Performance Max campaigns for product catalogues."),
       ("Local businesses","Search ads in your city, with call and location assets.")],
  steps=[("Audit","Account, tracking and competitor review."),("Plan","Campaign structure, budgets and targets."),("Launch","Campaigns, ads and tracking go live."),("Optimise","Weekly search term, bid and ad changes."),("Report","Monthly results and the plan for next month.")],
  tools=["gads","ga4","gtm","looker","google","shopify"],
  timeline=None,
  faqs=[("Is the ad budget included in management?","No. Your ad budget is paid directly to Google from your own Google Ads account. Our management covers strategy, setup, tracking, optimisation and reporting."),
        ("How soon will Google Ads bring leads?","Search campaigns can bring enquiries within days of launch. The first few weeks are a learning period in which we cut wasted search terms and shift budget to what converts."),
        ("What is Quality Score in Google Ads?","Quality Score is Google's 1 to 10 rating of how relevant your keyword, ad and landing page are to each other. A higher score usually means a lower cost per click and better ad positions."),
        ("Do I need a landing page for Google Ads?","A focused landing page that matches the ad usually converts better than a homepage. If your current pages are not built for ads, we can recommend changes or build dedicated landing pages.")],
  related=["landing-page-development","google-tag-manager","ga4-setup"], visual="ads"),
]

SVC = {s["slug"]: s for s in SERVICES}

TIER1 = ["Delhi NCR","Mumbai","Bengaluru","Hyderabad","Chennai","Kolkata","Pune","Ahmedabad"]
TIER2 = ["Jaipur","Lucknow","Chandigarh","Indore","Bhopal","Nagpur","Surat","Vadodara","Kochi","Coimbatore","Visakhapatnam","Bhubaneswar","Patna","Ranchi","Guwahati","Dehradun","Ludhiana","Nashik","Mysuru","Raipur"]
WORLD = ["United States","United Kingdom","Canada","Australia","United Arab Emirates","Saudi Arabia","Singapore","Germany","New Zealand"]

HOME_FAQS = [
 ("What services does Growfiiy offer?","Growfiiy offers website development, landing page development, web application development, Android and iOS app development, Shopify store development, SEO, Google Ads management, GA4 setup, Google Tag Manager setup and Google Search Console setup and optimisation."),
 ("Where is Growfiiy based, and which cities do you serve?","Growfiiy is an Indian web development and SEO company, founded in 2022. We work online with businesses in India's tier 1 cities, such as Delhi NCR, Mumbai, Bengaluru and Hyderabad, tier 2 cities such as Jaipur, Lucknow and Indore, and clients in other countries."),
 ("How much does a website or app cost?","Every project is quoted after a short call, because cost depends on the number of pages or features, the platform and integrations. You receive a written proposal with scope, timeline and price before any work starts."),
 ("How long does SEO take to work?","Most websites see meaningful movement in three to six months. Technical fixes can show sooner; competitive keywords take longer. Nobody can guarantee Google positions, so we report the work and the results every month."),
 ("What do I need to start a project?","Only a short call or a WhatsApp message about your business and goals. If you have a website, share the address and we will start with a free audit of its speed, SEO and tracking."),
]

# Blog posts live in content/posts/*.json (one file per post). See content/BLOG-GUIDE.md.
import json as _json, glob as _glob, os as _os
_ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
POSTS = sorted((_json.load(open(f)) for f in _glob.glob(_os.path.join(_ROOT, 'content', 'posts', '*.json'))),
               key=lambda p: (p['date'], p.get('time', '00:00'), p['slug']), reverse=True)
