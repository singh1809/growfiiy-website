# -*- coding: utf-8 -*-
"""Builds the static growfiiy.com site into ROOT. Run: python3 build.py <root>"""
import json, os, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from content import *

ROOT = sys.argv[1]
ICONS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'icons.json')))
E = html.escape

# ---------------------------------------------------------------- icons
def real(key, size=None, label=True):
    i = ICONS[key]
    a = f'role="img" aria-label="{E(i["title"])}"' if label else 'aria-hidden="true"'
    return f'<svg viewBox="0 0 24 24" {a} focusable="false"><path fill="#{i["hex"]}" d="{i["path"]}"/></svg>'

LINE = {
 'browser':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
 'layout':'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
 'code':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 10-2.5 2.5L10 15M14 10l2.5 2.5L14 15"/>',
 'phone':'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18h2"/>',
 'search':'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
 'check':'<path d="M20 6 9 17l-5-5"/>',
 'arrow':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'caret':'<path d="m6 9 6 6 6-6"/>',
 'call':'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
 'mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 'pin':'<path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 'shield':'<path d="M12 21s8-3.6 8-9.5V5l-8-3-8 3v6.5C4 17.4 12 21 12 21z"/><path d="m9 11.5 2 2 4-4"/>',
 'doc':'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 'chart':'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'chat':'<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
 'key':'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M16 7l3 3M14 9l2 2"/>',
 'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'cart':'<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L22 7H6"/>',
 'lock':'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
}
def line(name, cls='li'):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{LINE[name]}</svg>'
def stroke(name):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{LINE[name]}</svg>'
WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="'+ICONS['whatsapp']['path']+'"/></svg>'
CHECK = stroke('check'); ARROW = stroke('arrow')

def svc_icon(s, label=False):
    ic = s['icon']
    if ic.startswith('l:'): return line(ic[2:])
    return real(ic, label=label)

def url(slug): return f'/services/{slug}'
NOUN = {'website-development':'website development','landing-page-development':'landing page development','seo':'SEO','web-application-development':'web application development',
 'app-development':'app development','shopify-development':'Shopify store development','ga4-setup':'GA4 setup','google-tag-manager':'Google Tag Manager setup',
 'google-search-console':'Search Console setup','google-ads':'Google Ads management'}

# ---------------------------------------------------------------- tracking
def gtm_head():
    return gtm_main_head() + gtm_ads_head() + clarity_head()
def clarity_head():
    if not CLARITY_ID: return ''
    return f'''<script type="text/javascript">
    (function(c,l,a,r,i,t,y){{
        c[a]=c[a]||function(){{(c[a].q=c[a].q||[]).push(arguments)}};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    }})(window, document, "clarity", "script", "{CLARITY_ID}");
</script>
'''
def gtm_ads_head():
    if not GTM_ID_ADS: return ''
    return f'''<script async src="https://www.googletagmanager.com/gtm.js?id={GTM_ID_ADS}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
'''
def gtm_main_head():
    if not GTM_ID: return ''
    return f'''<script>window.dataLayer=window.dataLayer||[];(function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);}})(window,document,'script','dataLayer','{GTM_ID}');</script>
'''
def gtm_body():
    if not GTM_ID: return ''
    return f'<noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden" title="Google Tag Manager"></iframe></noscript>\n'
def gsc_meta():
    return f'<meta name="google-site-verification" content="{GSC_VERIFY}">\n' if GSC_VERIFY else ''

# ---------------------------------------------------------------- layout
def head(title, desc, path, schema=None, og_type='website', noindex=False, extra='', og_image='/assets/img/share.jpg', og_alt='Growfiiy: website development, SEO and app development'):
    canon = SITE + (path if path != '/' else '/')
    sch = ''.join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False, separators=(",",":"))}</script>\n' for s in (schema or []))
    robots = '<meta name="robots" content="noindex, follow">' if noindex else '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
{robots}
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="en" href="{canon}">
<link rel="alternate" hreflang="x-default" href="{canon}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Growfiiy">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="{SITE}{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{E(og_alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v={ASSET_V}">
{gsc_meta()}{gtm_head()}{extra}{sch}</head>
<body>
{gtm_body()}<a class="skip" href="#main">Skip to content</a>
'''

def mega():
    cols = ''
    for g, gname, _ in GROUPS:
        items = ''.join(f'<li><a href="{url(s["slug"])}"><span class="mi">{svc_icon(s)}</span><span><b>{E(s["name"])}</b><span>{E(s["short"])}</span></span></a></li>' for s in SERVICES if s['group'] == g)
        cols += f'<div><p class="mh">{gname}</p><ul>{items}</ul></div>'
    return f'''<div class="mega" id="mega">{cols}<div class="mega-foot"><span class="muted">Not sure what you need? Start with a free audit.</span><a class="arrow-link" href="/services">All services</a></div></div>'''

def header(active=''):
    def a(href, label, key):
        cur = ' aria-current="page"' if key == active else ''
        return f'<li><a href="{href}"{cur}>{label}</a></li>'
    mob = ''
    for g, gname, _ in GROUPS:
        mob += f'<p class="mh">{gname}</p><ul>' + ''.join(f'<li><a href="{url(s["slug"])}">{E(s["name"])}</a></li>' for s in SERVICES if s['group'] == g) + '</ul>'
    return f'''<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="/" aria-label="Growfiiy home"><img src="/assets/img/logo.png" alt="Growfiiy" width="87" height="34"></a>
    <nav aria-label="Main">
      <ul class="nav-links">
        <li><button type="button" data-mega-btn aria-expanded="false" aria-controls="mega">Services <svg class="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>{mega()}</li>
        {a('/about','About','about')}{a('/locations','Locations','locations')}{a('/blog','Blog','blog')}{a('/contact','Contact','contact')}
      </ul>
    </nav>
    <div class="nav-right">
      <a class="nav-phone" href="tel:{PHONE_TEL}">{stroke('call')}{PHONE}</a>
      <a class="btn btn-primary" href="/contact#f-contact">Get a free audit</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu">
    {mob}
    <p class="mh">Company</p><ul><li><a href="/services">All services</a></li><li><a href="/about">About</a></li><li><a href="/locations">Locations</a></li><li><a href="/blog">Blog</a></li><li><a href="/contact">Contact</a></li></ul>
    <a class="btn btn-primary" href="/contact#f-contact">Get a free audit</a>
    <a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a>
  </div>
'''

def footer():
    build = ''.join(f'<li><a href="{url(s["slug"])}">{E(s["name"])}</a></li>' for s in SERVICES if s['group'] == 'build')
    gm = ''.join(f'<li><a href="{url(s["slug"])}">{E(s["name"])}</a></li>' for s in SERVICES if s['group'] in ('grow','measure'))
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <img src="/assets/img/logo-white.png" alt="Growfiiy" width="82" height="32">
        <p>Growfiiy is a website development, SEO and app development company from India, working with businesses across India and worldwide since {FOUNDED}.</p>
        <ul><li><a href="tel:{PHONE_TEL}">{PHONE}</a></li><li><a href="mailto:{EMAIL}">{EMAIL}</a></li><li><a href="{WA}" target="_blank" rel="noopener">Send a WhatsApp</a></li></ul>
      </div>
      <div><h3>Build</h3><ul>{build}</ul></div>
      <div><h3>Grow &amp; measure</h3><ul>{gm}</ul></div>
      <div><h3>Company</h3><ul><li><a href="/about">About Growfiiy</a></li><li><a href="/services">All services</a></li><li><a href="/locations">Areas we serve</a></li><li><a href="/blog">Blog</a></li><li><a href="/contact">Contact</a></li><li><a href="/privacy-policy">Privacy policy</a></li></ul></div>
      <div><h3>Areas</h3><ul><li><a href="/locations#tier-1">Delhi NCR, Mumbai, Bengaluru</a></li><li><a href="/locations#tier-1">Hyderabad, Chennai, Kolkata, Pune</a></li><li><a href="/locations#tier-2">Tier 2 cities across India</a></li><li><a href="/locations#worldwide">US, UK, UAE, Australia</a></li></ul></div>
    </div>
    <div class="foot-bottom"><span>&copy; <span data-year>2026</span> Growfiiy. All rights reserved.</span><span>Product names and logos are trademarks of their owners.</span></div>
  </div>
</footer>
<a class="wa-float" href="{WA}" target="_blank" rel="noopener" aria-label="Chat with Growfiiy on WhatsApp">{WA_SVG}</a>
<script src="/assets/js/site.js?v={ASSET_V}" defer></script>
</body>
</html>
'''

def crumbs(items):
    lis = ''.join((f'<li><a href="{h}">{E(n)}</a></li>' if h else f'<li aria-current="page">{E(n)}</li>') for n, h in items)
    return f'<nav aria-label="Breadcrumb"><ol class="crumbs">{lis}</ol></nav>'

def crumb_schema(items):
    return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":i+1,"name":n,"item":SITE+(h or '')} for i,(n,h) in enumerate(items)]}

def faq_schema(faqs):
    return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faqs]}

def faq_html(faqs, open_first=True):
    out = ''
    for i,(q,a) in enumerate(faqs):
        o = ' open' if (open_first and i == 0) else ''
        out += f'<details{o}><summary>{E(q)}</summary><div class="ans"><p>{E(a)}</p></div></details>'
    return f'<div class="faq">{out}</div>'

ORG_ID = SITE + '/#organization'
ORG = {"@context":"https://schema.org","@type":["Organization","ProfessionalService"],"@id":ORG_ID,"name":"Growfiiy","url":SITE+"/",
 "logo":SITE+"/assets/img/icon-512.png","image":SITE+"/assets/img/share.jpg",
 "description":"Website development, SEO and app development company from India, founded in 2022.",
 "foundingDate":FOUNDED,"email":EMAIL,"telephone":"+91-6200954509",
 "address":{"@type":"PostalAddress","addressCountry":"IN"},
 "areaServed":[{"@type":"Country","name":"India"}]+[{"@type":"City","name":c} for c in TIER1]+[{"@type":"Country","name":c} for c in WORLD],
 "contactPoint":[{"@type":"ContactPoint","telephone":"+91-6200954509","contactType":"sales","email":EMAIL,"availableLanguage":["English","Hindi"]}],
 "knowsAbout":["Website development","SEO","Web application development","Mobile app development","Shopify","Google Analytics 4","Google Tag Manager","Google Search Console","Google Ads"],
 "hasOfferCatalog":{"@type":"OfferCatalog","name":"Services","itemListElement":[{"@type":"Offer","itemOffered":{"@type":"Service","name":s["name"],"url":SITE+url(s["slug"])}} for s in SERVICES]}}

def service_options(selected=''):
    opts = '<option value="">Choose a service</option>'
    for s in SERVICES:
        sel = ' selected' if s['slug'] == selected else ''
        opts += f'<option{sel}>{E(s["name"])}</option>'
    opts += '<option>Free website audit</option><option>Not sure yet</option>'
    return opts

def lead_form(fid, heading, sub, selected='', h='h2'):
    return f'''<form class="form" id="{fid}" action="https://api.web3forms.com/submit" method="POST" novalidate data-lead>
  <{h}>{heading}</{h}>
  <p>{sub}</p>
  <input type="hidden" name="access_key" value="{ACCESS_KEY}">
  <input type="hidden" name="subject" value="New enquiry from growfiiy.com">
  <input type="hidden" name="from_name" value="Growfiiy website">
  <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <div class="fields">
    <div class="field"><label for="{fid}-name">Name</label><input id="{fid}-name" name="name" autocomplete="name" required><span class="err" aria-live="polite"></span></div>
    <div class="field"><label for="{fid}-email">Email</label><input id="{fid}-email" type="email" name="email" autocomplete="email" required><span class="err" aria-live="polite"></span></div>
    <div class="field"><label for="{fid}-phone">Phone or WhatsApp</label><input id="{fid}-phone" type="tel" name="phone" autocomplete="tel" inputmode="tel" required><span class="err" aria-live="polite"></span></div>
    <div class="field"><label for="{fid}-site">Website <small>(if you have one)</small></label><input id="{fid}-site" name="website" inputmode="url" autocomplete="url"><span class="err"></span></div>
    <div class="field full"><label for="{fid}-service">Service</label><select id="{fid}-service" name="service" required>{service_options(selected)}</select><span class="err" aria-live="polite"></span></div>
    <div class="field full"><label for="{fid}-msg">Project details <small>(optional)</small></label><textarea id="{fid}-msg" name="message" rows="4"></textarea><span class="err"></span></div>
  </div>
  <button class="btn btn-primary" type="submit">Send enquiry</button>
  <div class="status" role="status" aria-live="polite"></div>
  <p class="fine">{stroke('lock')}<span>We use your details only to reply to this enquiry. See our <a class="tlink" href="/privacy-policy">privacy policy</a>.</span></p>
</form>'''

def contact_list():
    return f'''<ul class="contact-list">
  <li><a href="{WA}" target="_blank" rel="noopener"><span class="ic" style="color:#1DA851">{WA_SVG}</span><span><b>WhatsApp</b><span>{PHONE}</span></span></a></li>
  <li><a href="tel:{PHONE_TEL}"><span class="ic">{stroke('call')}</span><span><b>Call</b><span>{PHONE}</span></span></a></li>
  <li><a href="mailto:{EMAIL}"><span class="ic">{stroke('mail')}</span><span><b>Email</b><span>{EMAIL}</span></span></a></li>
</ul>'''

def enquire_section(selected='', title='Tell us about your project', sub=None, sec_id='enquire'):
    sub = sub or 'Share a few details and we will reply with next steps and a free audit of your current site, if you have one.'
    return f'''<section class="section soft" id="{sec_id}"><div class="wrap contact-grid">
  <div>
    <span class="eyebrow">Start a project</span>
    <h2>{title}</h2>
    <p class="lead">{sub}</p>
    {contact_list()}
    <p class="muted">Every project starts with a written proposal: scope, timeline and price, agreed before work begins.</p>
  </div>
  {lead_form('f-'+(selected or 'main'), 'Send an enquiry', 'All fields are needed except website and project details.', selected, h='h3')}
</div></section>'''

# ---------------------------------------------------------------- hero: free audit tool
# Each page's banner holds a working lead form. While nobody types, a demo types
# "yourbrand.in" into the radar and lights up the checklist. Once a visitor types
# their own address, the radar shows it and the list lights up with their input.
AUDIT = {
 None: ('Free website growth check', ['Mobile speed and Core Web Vitals','Google indexing and sitemap','Titles, headings and schema','GA4 and Tag Manager tracking','Forms, calls and WhatsApp leads'], ['ga4','gtm','gsc','gads','shopify','wordpress']),
 'website-development': ('Free website check', ['Mobile speed and Core Web Vitals','Design and trust on mobile','Titles, headings and schema','Forms and WhatsApp buttons','GA4 tracking']),
 'landing-page-development': ('Free landing page check', ['Load speed from an ad click','Headline and offer above the fold','Form length and friction','Conversion tracking','Match between ad and page']),
 'seo': ('Free SEO check', ['Google indexing and sitemap','Titles and meta descriptions','Schema and FAQ markup','Local SEO and Business Profile','Keywords your competitors rank for']),
 'web-application-development': ('Free web app check', ['Speed and Core Web Vitals','HTTPS and security headers','Sign-up and login flow','Mobile layout','Analytics events']),
 'app-development': ('Free app idea review', ['Website and store listing links','Features for version one','Android and iOS reach','Admin panel needs','Analytics events']),
 'shopify-development': ('Free Shopify store check', ['Store speed on mobile','Product page SEO and schema','Checkout and payments','GA4 purchase tracking','Collections and navigation']),
 'ga4-setup': ('Free GA4 tracking check', ['GA4 tag on every page','Key events for leads','Duplicate or missing tags','Referral and cross-domain issues','Consent mode']),
 'google-tag-manager': ('Free Tag Manager check', ['Container on every page','Tags, triggers and variables','Data layer events','Consent mode','Google Ads conversion tags']),
 'google-search-console': ('Free Search Console check', ['Property and verification','Sitemap status','Page indexing errors','Core Web Vitals report','Rich results']),
 'google-ads': ('Free Google Ads check', ['Conversion tracking','Landing page speed','Search terms and negatives','Ads and assets','Budget spent on wrong clicks']),
}
PAUSE = '<button class="stage-pause" type="button" aria-pressed="false" aria-label="Pause animation"><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg><svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></button>'

def audit_card(s=None):
    slug = s['slug'] if s else None
    a = AUDIT[slug]
    title, checks = a[0], a[1]
    icons = a[2] if len(a) > 2 else (s['tools'] + ['google'])[:6]
    if len(icons) < 6: icons = (icons + ['google','pagespeed','ga4','gsc'])[:6]
    orbit = ''.join(f'<span style="--a:{i*60}deg"><i>{real(k, label=False)}</i></span>' for i, k in enumerate(icons[:6]))
    rows = ''.join(f'<li style="--i:{i}">{CHECK}<span>{E(c)}</span></li>' for i, c in enumerate(checks))
    svc = s['name'] if s else 'Free website audit'
    return f'''<div class="audit stage-wrap" id="free-audit" data-audit>
  <form class="audit-form" id="hero-audit" action="https://api.web3forms.com/submit" method="POST" novalidate data-lead data-audit-form>
    <div class="audit-top">
      <h2 class="audit-title">{E(title)}</h2>
      <p class="audit-sub">Type your website. We check these five things by hand and send you a written list of fixes on WhatsApp.</p>
    </div>
    <div class="audit-scan">
      <div class="radar" aria-hidden="true"><div class="orbit">{orbit}</div><div class="sweep"></div><p class="radar-url"><b data-audit-url>yourbrand.in</b><i class="caret"></i></p></div>
      <div><p class="audit-what">What we check</p><ul class="audit-list">{rows}</ul></div>
    </div>
  </form>
  {PAUSE}
</div>'''

def tool_strip(keys, label='Tools we set up and build with', scroll=False):
    t = ''.join(f'<span class="tool">{real(k)}{E(ICONS[k]["title"])}</span>' for k in keys)
    if not scroll:
        return f'<div class="tools"><div class="wrap"><p>{label}</p>{t}</div></div>'
    # Auto-scrolling strip: the list is repeated once (hidden from screen readers) so the loop is seamless
    t2 = ''.join(f'<span class="tool">{real(k, label=False)}{E(ICONS[k]["title"])}</span>' for k in keys)
    return (f'<div class="tools tools-scroll"><div class="wrap"><p>{label}</p></div>'
            f'<div class="marquee"><div class="marquee-track"><div class="marquee-set">{t}</div>'
            f'<div class="marquee-set" aria-hidden="true">{t2}</div></div></div></div>')

def groups_html():
    out = ''
    for g, gname, gdesc in GROUPS:
        items = ''.join(f'<li><a class="svc-link" href="{url(s["slug"])}"><span class="ic">{svc_icon(s)}</span><span><b>{E(s["name"])}</b><span>{E(s["short"])}</span></span>{ARROW}</a></li>' for s in SERVICES if s['group'] == g)
        foot = f'<p class="group-foot">{CHECK}<span>Every build includes on-page SEO, GA4 and Search Console setup at launch.</span></p>' if g == 'build' else ''
        out += f'<div class="group g-{g}"><h3>{gname}</h3><p>{gdesc}</p><ul class="svc-list">{items}</ul>{foot}</div>'
    return f'<div class="groups">{out}</div>'

def close_band(h, p, primary=('Get a free audit','/contact')):
    return f'''<section class="section"><div class="wrap"><div class="close">
  <div><h2>{h}</h2><p>{p}</p></div>
  <div class="btn-row"><a class="btn btn-yellow" href="{primary[1]}">{primary[0]}</a><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a></div>
</div></div></section>'''

def strip_eyebrows(s):
    i = s.find('</section>')
    if i < 0: return s
    import re as _re
    return s[:i] + _re.sub(r'<span class="eyebrow">[^<]*</span>\s*', '', s[i:])

def write(path, s):
    s = strip_eyebrows(s)
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(s)

PAGES = []  # (path_url, lastmod, priority)

# ---------------------------------------------------------------- HOME
def build_home():
    steps = [("Free audit","We review your site's speed, SEO, tracking and competitors."),("Proposal","Scope, timeline and price in writing, agreed before work starts."),("Design and build","You review designs and a staging link before anything goes live."),("Launch","Redirects, sitemap, GA4, Tag Manager and Search Console in place."),("Grow","SEO, ads and monthly reports, if you want us to keep going.")]
    steps_html = ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in steps)
    why = [('doc',"Puts scope and price in writing","Scope, timeline and price are agreed in writing before any work starts."),
           ('key',"Keeps every account in your name","Domain, hosting, Google Analytics, Search Console and ad accounts are set up under your business."),
           ('chart',"Reports SEO work every month","A plain-language report of the work done and what moved. We never promise rankings."),
           ('chat',"Answers on WhatsApp, phone and email","You talk to the people who build and run your project.")]
    why_html = ''.join(f'<div class="card"><span class="ic">{line(i)}</span><h3>{t}</h3><p>{d}</p></div>' for i,t,d in why)
    posts = ''.join(f'<a class="card post-card" href="/blog/{p["slug"]}"><span class="meta">{p["tag"]} &middot; {p["read"]}</span><h3>{E(p["title"])}</h3><p>{E(p["desc"])}</p><span class="more arrow-link">Read the guide</span></a>' for p in POSTS)
    dg = f'''<div class="diagram" aria-label="How tracking connects: your website and landing pages send events through Google Tag Manager to GA4 and Google Ads, while Search Console reports how Google sees the site.">
  <div class="dg">
    <div class="dg-col"><div class="node">{line('browser')}<span>Website<small>Pages, forms, calls</small></span></div><div class="node">{line('layout')}<span>Landing pages<small>Ad traffic</small></span></div><div class="node">{line('phone')}<span>App<small>In-app events</small></span></div></div>
    <div class="node hub">{real('gtm')}<span>Google Tag Manager<small>Decides what is measured and when</small></span></div>
    <div class="dg-col"><div class="node">{real('ga4')}<span>GA4<small>Reports and key events</small></span></div><div class="node">{real('gads')}<span>Google Ads<small>Conversions for bidding</small></span></div><div class="node">{real('gsc')}<span>Search Console<small>How Google sees the site</small></span></div></div>
  </div>
</div>'''
    t1 = ''.join(f'<li>{c}</li>' for c in TIER1); t2 = ''.join(f'<li>{c}</li>' for c in TIER2[:12]); w = ''.join(f'<li>{c}</li>' for c in WORLD[:6])
    body = f'''{header()}
<main id="main">
<section class="hero"><div class="mesh" aria-hidden="true"></div>
  <div class="wrap hero-grid">
    <div data-enter>
      <span class="eyebrow">Websites, apps, SEO and Google Ads</span>
      <h1>Web development and SEO company in India</h1>
      <p class="lead">Growfiiy builds websites, landing pages, web apps and mobile apps, then grows them with SEO and Google Ads. Every site launches with GA4, Tag Manager and Search Console set up.</p>
      <div class="btn-row"><a class="btn btn-primary" href="/contact#f-contact">Get a free audit</a><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a></div>
      <ul class="hero-facts"><li>{CHECK}Founded in {FOUNDED}</li><li>{CHECK}10 services</li><li>{CHECK}Clients across India and abroad</li></ul>
    </div>
    {audit_card()}
  </div>
</section>
{tool_strip(['ga4','gtm','gsc','gads','claude','gemini','n8n','zapier','make','langchain','react','nextjs','typescript','tailwind','nodejs','python','wordpress','shopify','flutter','firebase','supabase','docker','vercel','cloudflare'], 'Tools we set up and build with, from custom code to AI automation', scroll=True)}
<section class="section" id="services"><div class="wrap">
  <div class="head"><div><span class="eyebrow">Services</span><h2>Ten services in three groups</h2></div><p>Start with the one you need now. Every website we build is ready for SEO, ads and tracking later.</p></div>
  {groups_html()}
</div></section>
<section class="section soft"><div class="wrap split split-dg">
  <div>
    <span class="eyebrow">Built to be found</span>
    <h2>SEO and tracking come built in</h2>
    <p class="lead">Every site we launch has analytics, a sitemap in Search Console and mobile pages checked for speed.</p>
    <ul class="checks" style="margin-top:26px">
      <li>{CHECK}<span>Clean headings, unique titles and meta descriptions on every page</span></li>
      <li>{CHECK}<span>Schema markup so Google and AI answers understand your business</span></li>
      <li>{CHECK}<span>Core Web Vitals checked on mobile before launch</span></li>
      <li>{CHECK}<span>Forms, calls and WhatsApp clicks tracked as conversions</span></li>
    </ul>
  </div>
  {dg}
</div></section>
<section class="section dark"><div class="wrap">
  <div class="head"><div><span class="eyebrow">How we work</span><h2>Five steps from audit to launch</h2></div><p>You sign off each step before the next one starts.</p></div>
  <ol class="steps">{steps_html}</ol>
</div></section>
<section class="section"><div class="wrap">
  <div class="head"><div><span class="eyebrow">Why Growfiiy</span><h2>Four rules on every project</h2></div><p>They decide how we quote, set up accounts, report and stay in touch.</p></div>
  <div class="cards four">{why_html}</div>
</div></section>
<section class="section cream"><div class="wrap">
  <div class="head"><div><span class="eyebrow">Areas we serve</span><h2>Cities and countries we serve</h2></div><p>We work online, with calls, reviews and updates over video, phone and WhatsApp. <a class="tlink" href="/locations">See all areas</a></p></div>
  <div class="cities">
    <div class="card"><h3 style="margin-top:0">Tier 1 cities</h3><ul class="chips">{t1}</ul></div>
    <div class="card"><h3 style="margin-top:0">Tier 2 cities</h3><ul class="chips">{t2}</ul></div>
    <div class="card"><h3 style="margin-top:0">Worldwide</h3><ul class="chips">{w}</ul></div>
  </div>
</div></section>
<section class="section soft"><div class="wrap faq-wrap">
  <div><span class="eyebrow">FAQ</span><h2>Questions about Growfiiy</h2><p>Another question? <a class="tlink" href="/contact">Contact us</a>.</p></div>
  {faq_html(HOME_FAQS)}
</div></section>
{close_band("A free audit of your website","Send us your website address. We check its speed, SEO and tracking, and tell you what to fix first.")}
</main>
'''
    website = {"@context":"https://schema.org","@type":"WebSite","@id":SITE+"/#website","url":SITE+"/","name":"Growfiiy","publisher":{"@id":ORG_ID},"inLanguage":"en-IN"}
    write('index.html', head("Website Development & SEO Company in India | Growfiiy",
      "Growfiiy builds websites, landing pages, web apps and mobile apps, and runs SEO, Google Ads, GA4, GTM and Search Console setup for businesses since 2022.",
      '/', [ORG, website, faq_schema(HOME_FAQS)]) + body + footer())
    PAGES.append(('/', '1.0'))

# ---------------------------------------------------------------- SERVICES HUB
def build_services_hub():
    cards = ''
    for g, gname, gdesc in GROUPS:
        items = ''.join(f'<a class="card" href="{url(s["slug"])}"><span class="ic">{svc_icon(s)}</span><h3>{E(s["name"])}</h3><p>{E(s["lead"].split(". ")[0].rstrip("."))}.</p><span class="more arrow-link">See {E(s["name"])}</span></a>' for s in SERVICES if s['group'] == g)
        cards += f'<section class="section{" soft" if g=="grow" else ""}"><div class="wrap"><div class="head"><div><span class="eyebrow">{gname}</span><h2>{gdesc}</h2></div></div><div class="cards">{items}</div></div></section>'
    items = [("Home","/"),("Services",None)]
    body = f'''{header('services')}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  {crumbs(items)}
  <span class="eyebrow">Services</span>
  <h1>Website, app, SEO and analytics services</h1>
  <p class="lead">Growfiiy offers ten connected services in three groups: we build websites and apps, grow them with SEO and Google Ads, and measure results with GA4, Google Tag Manager and Search Console.</p>
  <div class="btn-row"><a class="btn btn-primary" href="/contact#f-contact">Get a free audit</a><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a></div>
</div></section>
{cards}
{close_band("Help choosing a service","Tell us what you want to achieve and we will suggest where to start.")}
</main>
'''
    sch = [crumb_schema(items), {"@context":"https://schema.org","@type":"ItemList","name":"Growfiiy services","itemListElement":[{"@type":"ListItem","position":i+1,"url":SITE+url(s['slug']),"name":s['name']} for i,s in enumerate(SERVICES)]}]
    write('services.html', head("Web, App, SEO & Analytics Services | Growfiiy",
      "Growfiiy's services: website, landing page, web app, mobile app and Shopify development, SEO, Google Ads, GA4, Tag Manager and Search Console setup.",
      '/services', sch) + body + footer())
    PAGES.append(('/services','0.9'))

# ---------------------------------------------------------------- SERVICE PAGES
def build_service(s):
    path = url(s['slug'])
    items = [("Home","/"),("Services","/services"),(s['name'],None)]
    gname = dict((g,n) for g,n,_ in GROUPS)[s['group']]
    inc = ''.join(f'<li>{CHECK}<span>{E(x)}</span></li>' for x in s['included'])
    fit = ''.join(f'<div class="card"><h3>{E(t)}</h3><p>{E(d)}</p></div>' for i,(t,d) in enumerate(s['fit']))
    steps = ''.join(f'<li><h3>{E(a)}</h3><p>{E(b)}</p></li>' for a,b in s['steps'])
    tools = ''.join(f'<div class="node">{real(k)}<span>{E(ICONS[k]["title"])}</span></div>' for k in s['tools'])
    rel = ''.join(f'<a class="card" href="{url(r)}"><span class="ic">{svc_icon(SVC[r])}</span><h3>{E(SVC[r]["name"])}</h3><p>{E(SVC[r]["short"])}.</p><span class="more arrow-link">See {E(SVC[r]["name"])}</span></a>' for r in s['related'])
    # Up to 3 posts that support this service: posts where it is the main service first, then newest first.
    guides = [q for q in POSTS if s['slug'] in q.get('services', [])]
    guides.sort(key=lambda q: q['date'] + q.get('time', ''), reverse=True)
    guides = sorted(guides, key=lambda q: q['services'].index(s['slug']))[:3]
    guide_cards = ''.join(f'<a class="card post-card" href="/blog/{q["slug"]}"><span class="meta">{E(q["tag"])} &middot; {q["read"]}</span><h3>{E(q["title"])}</h3><p>{E(q["desc"])}</p><span class="more arrow-link">Read the guide</span></a>' for q in guides)
    guides_sec = (f'''<div class="head"><div><span class="eyebrow">Guides</span><h2>Guides on {E(NOUN[s['slug']])}</h2></div><p>Written by the Growfiiy team from the problems we fix for clients.</p></div>
  <div class="cards" style="margin-bottom:72px">{guide_cards}</div>
  ''') if guides else ''
    timeline = s['timeline'] or 'The timeline depends on your scope and is confirmed in writing in your proposal before work starts.'
    body = f'''{header('services')}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap hero-grid">
  <div data-enter>
    {crumbs(items)}
    <span class="eyebrow">{gname} &middot; {E(s['name'])}</span>
    <h1>{E(s['h1'])}</h1>
    <p class="lead">{E(s['lead'])}</p>
    <div class="btn-row"><a class="btn btn-primary" href="#enquire">Get a free audit</a><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a></div>
  </div>
  {audit_card(s)}
</div></section>
<section class="section"><div class="wrap split top">
  <div>
        <h2>{E(s['q'])}</h2>
    <div class="answer"><p>{E(s['a'])}</p></div>
  </div>
  <div>
    <h3 style="font-size:1.4rem;font-weight:400;letter-spacing:-.02em">What's included in our {E(NOUN[s['slug']])} service</h3>
    <ul class="checks" style="margin-top:20px">{inc}</ul>
  </div>
</div></section>
<section class="section soft"><div class="wrap">
  <div class="head"><div><span class="eyebrow">Who it's for</span><h2>Who this service is built for</h2></div><p>{E(s['short'])}, for businesses in India's major cities and clients abroad.</p></div>
  <div class="cards">{fit}</div>
</div></section>
<section class="section dark"><div class="wrap">
  <div class="head"><div><span class="eyebrow">Process</span><h2>How the work runs</h2></div><p>You approve each step before the next one starts.</p></div>
  <ol class="steps">{steps}</ol>
</div></section>
<section class="section"><div class="wrap split top">
  <div>
    <span class="eyebrow">Tools and timeline</span>
    <h2>Platforms we use</h2>
    <p class="lead">{E(timeline)}</p>
  </div>
  <div class="cards two" style="gap:12px">{tools}</div>
</div></section>
<section class="section soft"><div class="wrap faq-wrap">
  <div><span class="eyebrow">FAQ</span><h2>{E(s['name'])} questions</h2><p>More questions? <a class="tlink" href="{WA}" target="_blank" rel="noopener">Send a WhatsApp</a>.</p></div>
  {faq_html(s['faqs'])}
</div></section>
<section class="section"><div class="wrap">
  {guides_sec}<div class="head"><div><span class="eyebrow">Related</span><h2>Services that work well with this one</h2></div></div>
  <div class="cards">{rel}</div>
</div></section>
{enquire_section(s['slug'], f"Get a quote for {E(NOUN[s['slug']])}")}
</main>
'''
    service = {"@context":"https://schema.org","@type":"Service","name":s['name'],"serviceType":s['name'],"description":s['desc'],
      "url":SITE+path,"provider":{"@id":ORG_ID},
      "areaServed":[{"@type":"Country","name":"India"}]+[{"@type":"Country","name":c} for c in WORLD[:5]],
      "audience":{"@type":"BusinessAudience","name":"Businesses"}}
    org_min = {"@context":"https://schema.org","@type":"Organization","@id":ORG_ID,"name":"Growfiiy","url":SITE+"/","logo":SITE+"/assets/img/icon-512.png"}
    write(f'services/{s["slug"]}.html', head(s['title'], s['desc'], path, [org_min, service, crumb_schema(items), faq_schema(s['faqs'])]) + body + footer())
    PAGES.append((path,'0.9'))

# ---------------------------------------------------------------- ABOUT
def build_about():
    items = [("Home","/"),("About",None)]
    vals = [('doc',"Plain proposals","Scope, timeline and price in writing before work starts, so you always know what you are paying for."),
            ('key',"You own your assets","Domains, hosting, analytics, Search Console and ad accounts belong to your business, not to us."),
            ('chart',"Tracking from launch day","GA4, Tag Manager and Search Console go in at launch, so SEO and ad decisions rest on data."),
            ('shield',"No ranking guarantees","We commit to the work in the plan and report the results every month.")]
    vals_html = ''.join(f'<div class="card"><span class="ic">{line(i)}</span><h3>{t}</h3><p>{d}</p></div>' for i,t,d in vals)
    body = f'''{header('about')}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  {crumbs(items)}
  <span class="eyebrow">About Growfiiy</span>
  <h1>About Growfiiy, a web development and SEO company</h1>
  <p class="lead">Growfiiy is an Indian company that builds websites, landing pages, web apps and mobile apps, and helps them grow through SEO, Google Ads and proper analytics. We started in {FOUNDED} and work with businesses across India and abroad.</p>
</div></section>
<section class="section"><div class="wrap split top">
  <div><h2>What Growfiiy does</h2></div>
  <div class="prose">
    <p class="lead">Growfiiy started in {FOUNDED}. One team builds your website or app and also sets up the tracking and search work around it.</p>
    <p>That means the people who code your site also install GA4 and Google Tag Manager, verify Search Console, write the on-page SEO and, if you want, run your SEO and Google Ads afterwards. Every handover point between a designer, a developer and a marketing agency is inside one team.</p>
    <p>We build on WordPress, Shopify and custom code (HTML, JavaScript, React and Next.js), develop web applications and Android and iOS apps, and manage search marketing for clients in India's tier 1 and tier 2 cities and in other countries.</p>
  </div>
</div></section>
<section class="section soft"><div class="wrap">
  <div class="head"><div><span class="eyebrow">What we believe</span><h2>Rules we keep on every project</h2></div><p>They shape every proposal, build and report.</p></div>
  <div class="cards four">{vals_html}</div>
</div></section>
<section class="section"><div class="wrap">
  <div class="head"><div><span class="eyebrow">What we do</span><h2>Services we offer</h2></div><p>Pick one or combine them. <a class="tlink" href="/services">See every service</a></p></div>
  {groups_html()}
</div></section>
{tool_strip(['wordpress','shopify','react','nextjs','flutter','nodejs','ga4','gtm','gsc','gads'], 'Platforms and tools')}
{close_band("A free first call about your website","Tell us where your website is now and what you want from it. We reply with next steps.")}
</main>
'''
    about = {"@context":"https://schema.org","@type":"AboutPage","url":SITE+"/about","name":"About Growfiiy","about":{"@id":ORG_ID}}
    write('about.html', head("About Growfiiy | Web Development & SEO Company Since 2022",
      "Growfiiy is an Indian website development, SEO and app development company founded in 2022, working with businesses in India's major cities and worldwide.",
      '/about', [ORG, about, crumb_schema(items)]) + body + footer())
    PAGES.append(('/about','0.7'))

# ---------------------------------------------------------------- LOCATIONS
def build_locations():
    items = [("Home","/"),("Areas we serve",None)]
    t1 = ''.join(f'<li>{c}</li>' for c in TIER1); t2 = ''.join(f'<li>{c}</li>' for c in TIER2); w = ''.join(f'<li>{c}</li>' for c in WORLD)
    faqs = [("Do you work with businesses outside my city?","Yes. All our work is done online. Discovery calls, design reviews and updates happen over video calls, phone and WhatsApp, so businesses in any Indian city or country can work with us in the same way."),
            ("Can you do local SEO for a business in my city?","Yes. Local SEO for a city combines Google Business Profile optimisation, consistent business details across directories, reviews and pages written for that city's searches. We plan it around the areas you serve."),
            ("Do you work with clients in the US, UK and UAE?","Yes. We work with international clients and schedule calls around their time zone. India's working hours overlap with the UAE's for the whole day and with the UK's in the afternoon, and US calls are usually set for Indian evening or early morning.")]
    body = f'''{header('locations')}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  {crumbs(items)}
  <span class="eyebrow">Areas we serve</span>
  <h1>Web development and SEO across India and worldwide</h1>
  <p class="lead">Growfiiy works online with businesses in India's tier 1 and tier 2 cities and with clients in the US, UK, UAE, Australia and beyond. Every service, from website development to Google Ads, is delivered the same way wherever you are.</p>
  <div class="btn-row"><a class="btn btn-primary" href="/contact#f-contact">Get a free audit</a></div>
</div></section>
<section class="section" id="tier-1"><div class="wrap split top">
  <div><span class="eyebrow">Tier 1 cities</span><h2>India's metro cities</h2><p class="lead">Businesses in metros compete with the most advertisers and the strongest websites. We focus on fast sites, precise local SEO and tightly tracked Google Ads.</p></div>
  <div class="card"><ul class="chips">{t1}</ul></div>
</div></section>
<section class="section soft" id="tier-2"><div class="wrap split top">
  <div><span class="eyebrow">Tier 2 cities</span><h2>Fast-growing cities across India</h2><p class="lead">In tier 2 cities many local searches still have weak competition. A well-built website with local SEO and a complete Google Business Profile can win them sooner.</p></div>
  <div class="card"><ul class="chips">{t2}</ul></div>
</div></section>
<section class="section" id="worldwide"><div class="wrap split top">
  <div><span class="eyebrow">Worldwide</span><h2>International clients</h2><p class="lead">We build and market websites for clients outside India, including sites that target more than one country with hreflang and country-specific pages.</p></div>
  <div class="card"><ul class="chips">{w}</ul></div>
</div></section>
<section class="section soft"><div class="wrap faq-wrap">
  <div><span class="eyebrow">FAQ</span><h2>Working with us remotely</h2></div>
  {faq_html(faqs)}
</div></section>
{close_band("Free audits for any city or country","Send your website address on WhatsApp or through the contact form.")}
</main>
'''
    write('locations.html', head("Web Development & SEO Services Across India | Growfiiy",
      "Website development and SEO for businesses in Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Pune, tier 2 cities across India, and the US, UK and UAE.",
      '/locations', [crumb_schema(items), faq_schema(faqs)]) + body + footer())
    PAGES.append(('/locations','0.7'))

# ---------------------------------------------------------------- CONTACT
def build_contact():
    items = [("Home","/"),("Contact",None)]
    faqs = [("What happens after I send an enquiry?","We read your message, look at your current website if you have one, and reply with questions or next steps. If the project fits, we schedule a short call and then send a written proposal."),
            ("Do you offer a free website audit?","Yes. Send your website address and we will review its speed, on-page SEO, Search Console and tracking setup, and tell you what to fix first.")]
    body = f'''{header('contact')}
<main id="main">
<section class="page-hero" style="padding-bottom:0"><div class="mesh" aria-hidden="true"></div><div class="wrap contact-grid">
  <div data-enter>
    {crumbs(items)}
    <span class="eyebrow">Contact</span>
    <h1>Contact Growfiiy</h1>
    <p class="lead">Tell us about your website, app or marketing goal. Message us on WhatsApp for the quickest reply, or use the form for a free audit and a written proposal.</p>
    {contact_list()}
  </div>
  {lead_form('f-contact','Send an enquiry','Share a few details. Phone, email and service are needed so we can reply properly.', h='h2')}
</div></section>
<section class="section"><div class="wrap faq-wrap">
  <div><span class="eyebrow">FAQ</span><h2>Before you get in touch</h2></div>
  {faq_html(faqs)}
</div></section>
</main>
'''
    cp = {"@context":"https://schema.org","@type":"ContactPage","url":SITE+"/contact","name":"Contact Growfiiy","about":{"@id":ORG_ID}}
    write('contact.html', head("Contact Growfiiy | Free Website & SEO Audit",
      "Contact Growfiiy on WhatsApp, phone or email for website, app, SEO, Google Ads or analytics work. Get a free website audit and a written proposal.",
      '/contact', [ORG, cp, crumb_schema(items), faq_schema(faqs)]) + body + footer())
    PAGES.append(('/contact','0.8'))

# ---------------------------------------------------------------- BLOG
def build_blog():
    items = [("Home","/"),("Blog",None)]
    cards = ''.join(f'<a class="card post-card" href="/blog/{p["slug"]}"><span class="meta">{nice_date(p["date"])} &middot; {p["tag"]} &middot; {p["read"]}</span><h3>{E(p["title"])}</h3><p>{E(p["desc"])}</p><span class="more arrow-link">Read the guide</span></a>' for p in POSTS)
    body = f'''{header('blog')}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  {crumbs(items)}
  <span class="eyebrow">Blog</span>
  <h1>Guides on websites, SEO and analytics</h1>
  <p class="lead">Practical, plain-language guides from the Growfiiy team on building websites, ranking on Google and measuring results.</p>
</div></section>
<section class="section"><div class="wrap"><h2 class="sr-only">All articles</h2><div class="cards">{cards}</div></div></section>
{close_band("SEO and tracking, done for you","Send your website address for a free audit of its SEO, speed and tracking.")}
</main>
'''
    write('blog.html', head("Blog: Website, SEO & Analytics Guides | Growfiiy",
      "Practical guides on Google Search Console, GA4, Google Tag Manager, landing pages and SEO from the Growfiiy team.",
      '/blog', [crumb_schema(items)]) + body + footer())
    PAGES.append(('/blog','0.6'))
    for p in POSTS: build_post(p)

import re as _re, datetime as _dt
def md(text):
    """Escape, then allow **bold** and [text](url) links. External links open in a new tab."""
    s = E(text)
    s = _re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    def link(m):
        t, u = m.group(1), m.group(2)
        if u.startswith('http') and 'growfiiy.com' not in u:
            return f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
        return f'<a href="{u.replace("https://growfiiy.com","")}">{t}</a>'
    return _re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, s)

def nice_date(iso):
    d = _dt.date.fromisoformat(iso)
    return f"{d.day} {d.strftime('%B %Y')}"

def post_image(p):
    """Per-post share image (assets/img/blog/<slug>.jpg) when it exists, else the site share image."""
    rel = f'/assets/img/blog/{p["slug"]}.jpg'
    return rel if os.path.exists(os.path.join(ROOT, rel.lstrip('/'))) else '/assets/img/share.jpg'

def build_post(p):
    path = f'/blog/{p["slug"]}'
    items = [("Home","/"),("Blog","/blog"),(p['title'],None)]
    toc_items = ([("Step by step","steps")] if p.get('howto') else []) + [(s['h'], f'h{i}') for i,s in enumerate(p['sections'])]
    toc = ''.join(f'<li><a href="#{i}">{E(h)}</a></li>' for h,i in toc_items)
    hb = ''
    if p.get('howto'):
        hb = '<h2 id="steps">Step by step</h2><ol>' + ''.join(f'<li><strong>{E(s["name"])}.</strong> {md(s["text"])}</li>' for s in p['howto']) + '</ol>'
    secs = ''
    for i, s in enumerate(p['sections']):
        secs += f'<h2 id="h{i}">{E(s["h"])}</h2>' + ''.join(f'<p>{md(x)}</p>' for x in s.get('p', []))
        if s.get('ul'): secs += '<ul>' + ''.join(f'<li>{md(x)}</li>' for x in s['ul']) + '</ul>'
        if s.get('ol'): secs += '<ol>' + ''.join(f'<li>{md(x)}</li>' for x in s['ol']) + '</ol>'
    srcs = ''
    if p.get('sources'):
        srcs = '<h2 id="sources">Sources</h2><ul class="sources">' + ''.join(f'<li><a href="{E(s["url"])}" target="_blank" rel="noopener">{E(s["title"])}</a></li>' for s in p['sources']) + '</ul>'
    svc = [SVC[x] for x in p.get('services', []) if x in SVC]
    help_links = ', '.join(f'<a href="{url(s["slug"])}">{E(NOUN[s["slug"]])}</a>' for s in svc)
    others = [q for q in POSTS if q['slug'] != p['slug']]
    shared = sorted(others, key=lambda q: (-len(set(q.get('services', [])) & set(p.get('services', []))), q['date']), reverse=False)[:3]
    more = ''.join(f'<a class="card post-card" href="/blog/{q["slug"]}"><span class="meta">{E(q["tag"])} &middot; {q["read"]}</span><h3>{E(q["title"])}</h3><p>{E(q["desc"])}</p><span class="more arrow-link">Read the guide</span></a>' for q in shared)
    upd = f'<span>Updated <time datetime="{p["updated"]}">{nice_date(p["updated"])}</time></span>' if p.get('updated') and p['updated'] != p['date'] else ''
    body = f'''{header('blog')}
<main id="main">
<article>
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  {crumbs(items)}
  <span class="eyebrow">{E(p['tag'])}</span>
  <h1 style="max-width:22ch">{E(p['title'])}</h1>
  <div class="byline"><span>By the Growfiiy team</span><span>Published <time datetime="{p['date']}">{nice_date(p['date'])}</time></span>{upd}<span>{p['read']}</span></div>
</div></section>
<section class="section" style="padding-top:24px"><div class="wrap"><div class="article prose">
  <div class="answer"><p><strong>Quick answer:</strong> {md(p['answer'])}</p></div>
  <nav class="toc" aria-label="Contents"><h2>Contents</h2><ol>{toc}</ol></nav>
  {hb}{secs}
  <h2>Help with this</h2>
  <p>Growfiiy handles this as part of our {help_links} services. <a href="/contact">Contact us</a> for a free audit of your website.</p>
  {srcs}
</div></div></section>
</article>
{('<section class="section soft"><div class="wrap"><div class="head"><div><h2>Related guides</h2></div></div><div class="cards">' + more + '</div></div></section>') if more else ''}
{close_band("A free audit of your website","Send your website address and we will check its SEO, speed and tracking for free.")}
</main>
'''
    art = {"@context":"https://schema.org","@type":"BlogPosting","headline":p['title'],"description":p['desc'],"datePublished":p['date'],"dateModified":p.get('updated', p['date']),
           "author":{"@type":"Organization","@id":ORG_ID,"name":"Growfiiy"},"publisher":{"@id":ORG_ID},"mainEntityOfPage":SITE+path,"image":SITE+post_image(p),"inLanguage":"en-IN",
           "about":[{"@type":"Service","name":s['name'],"url":SITE+url(s['slug'])} for s in svc]}
    if p.get('sources'): art["citation"] = [s['url'] for s in p['sources']]
    sch = [{"@context":"https://schema.org","@type":"Organization","@id":ORG_ID,"name":"Growfiiy","url":SITE+"/","logo":SITE+"/assets/img/icon-512.png"}, art, crumb_schema(items)]
    if p.get('howto'):
        sch.append({"@context":"https://schema.org","@type":"HowTo","name":p['title'],"step":[{"@type":"HowToStep","position":i+1,"name":s['name'],"text":_re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', s['text'])} for i,s in enumerate(p['howto'])]})
    t = p['seo_title'] + ' | Growfiiy' if len(p['seo_title']) <= 48 else p['seo_title']
    write(f'blog/{p["slug"]}.html', head(t, p['desc'], path, sch, og_type='article', og_image=post_image(p), og_alt=p['title']) + body + footer())
    PAGES.append((path,'0.6',p.get('updated', p['date'])))

# ---------------------------------------------------------------- PRIVACY, 404
def build_privacy():
    items = [("Home","/"),("Privacy policy",None)]
    body = f'''{header()}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>{crumbs(items)}<h1>Privacy policy</h1><p class="lead">Last updated 13 December 2026. This page explains what information growfiiy.com collects and how it is used.</p></div></section>
<section class="section" style="padding-top:24px"><div class="wrap"><div class="article prose">
<h2>Information you send us</h2><p>When you use a contact form, we receive the details you enter: your name, email address, phone number, website address, the service you chose and your message. The form is delivered to our inbox by Web3Forms, a form-processing service, and a copy is stored in our own database on Cloudflare so our team can follow up. We use these details only to reply to your enquiry and to prepare a proposal.</p>
<h2>WhatsApp, phone and email</h2><p>If you contact us on WhatsApp, by phone or by email, we receive the information you share in that conversation and use it to respond to you.</p>
<h2>Analytics and cookies</h2><p>We may use Google Analytics and Google Tag Manager to understand how visitors use this website, such as which pages are visited. These tools can set cookies. They do not give us your name or contact details.</p><p>We also count page views on our own server, without cookies, to see which pages are read. We record the page, the referring website, the country and the device type. To count daily visitors we keep a one-way code made from your connection details, which changes every day and is deleted after three days.</p>
<h2>Sharing</h2><p>We do not sell your information. We share it only with services needed to run this website and reply to you, such as our form and email providers, or where the law requires it.</p>
<h2>Your choices</h2><p>You can ask us to show, correct or delete the information we hold about you by writing to <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
</div></div></section>
</main>
'''
    write('privacy-policy.html', head("Privacy Policy | Growfiiy", "How growfiiy.com collects and uses information sent through its contact forms, WhatsApp, phone, email and analytics.", '/privacy-policy', [crumb_schema(items)]) + body + footer())
    PAGES.append(('/privacy-policy','0.2'))

def build_404():
    body = f'''{header()}
<main id="main">
<section class="page-hero" style="min-height:60vh"><div class="mesh" aria-hidden="true"></div><div class="wrap" data-enter>
  <span class="eyebrow">Error 404</span>
  <h1>This page doesn't exist</h1>
  <p class="lead">The address may be old or mistyped. These pages are a good place to continue.</p>
  <div class="btn-row"><a class="btn btn-primary" href="/">Go to the homepage</a><a class="btn btn-ghost" href="/services">See our services</a></div>
</div></section>
</main>
'''
    write('404.html', head("Page not found | Growfiiy", "The page you are looking for could not be found.", '/404', noindex=True) + body + footer())

# ---------------------------------------------------------------- SEO files
def build_seo_files():
    urls = ''.join(f'<url><loc>{SITE}{x[0]}</loc><lastmod>{x[2] if len(x) > 2 else UPDATED}</lastmod><priority>{x[1]}</priority></url>\n' for x in PAGES)
    write('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    write('robots.txt', f'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: {SITE}/sitemap.xml\n')
    svc = '\n'.join(f'- [{s["name"]}]({SITE}{url(s["slug"])}): {s["a"]}' for s in SERVICES)
    posts = '\n'.join(f'- [{p["title"]}]({SITE}/blog/{p["slug"]}): {p["answer"]}' for p in POSTS)
    write('llms.txt', f'''# Growfiiy

> Growfiiy is a website development, SEO and app development company from India, founded in {FOUNDED}. It serves businesses in India's tier 1 and tier 2 cities and clients worldwide. Contact: {EMAIL}, {PHONE} (phone and WhatsApp).

Prices are not published; every project is quoted in a written proposal.

## Services
{svc}

## Company
- [About]({SITE}/about): Founded in {FOUNDED}. Builds websites and apps and grows them with SEO, Google Ads and analytics.
- [Areas served]({SITE}/locations): Tier 1 and tier 2 cities across India; US, UK, UAE, Australia and other countries.
- [Contact]({SITE}/contact): WhatsApp, phone, email and enquiry form. Free website audit on request.

## Guides
{posts}
''')
    write('_redirects', '''/pricing /contact 301
/pricing.html /contact 301
/portfolio /services 301
/portfolio.html /services 301
/index.html / 301
/services/ /services 301
/blog/ /blog 301
''')
    write('_headers', '''/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/admin/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
''')

# ---------------------------------------------------------------- admin panel data (read by /admin)
def build_admin_data():
    import re as _r
    pages = []
    for x in PAGES:
        path = x[0]
        f = 'index.html' if path == '/' else path.lstrip('/') + '.html'
        try: h = open(os.path.join(ROOT, f), encoding='utf-8').read()
        except OSError: continue
        g = lambda pat: (_r.search(pat, h, _r.S) or [None, ''])[1]
        kind = 'Home' if path == '/' else 'Service' if path.startswith('/services/') else 'Blog post' if path.startswith('/blog/') else 'Page'
        pages.append({'path': path, 'file': f, 'kind': kind, 'title': html.unescape(g(r'<title>(.*?)</title>')),
                      'desc': html.unescape(g(r'<meta name="description" content="(.*?)"')), 'h1': html.unescape(_r.sub('<[^>]+>', '', g(r'<h1[^>]*>(.*?)</h1>'))),
                      'lastmod': x[2] if len(x) > 2 else UPDATED, 'priority': x[1]})
    os.makedirs(os.path.join(ROOT, 'admin', 'data'), exist_ok=True)
    json.dump(pages, open(os.path.join(ROOT, 'admin', 'data', 'pages.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(POSTS, open(os.path.join(ROOT, 'admin', 'data', 'posts.json'), 'w'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- AD LANDING PAGES (/lp/*)
# Short pages for Google Ads traffic: no menu, one goal (free audit or enquiry),
# noindex and left out of the sitemap so they never compete with the SEO pages.
LP = {
 'website-development': dict(
   svc='website-development', path='/lp/website-development',
   title='Website & Landing Page Development | Growfiiy',
   desc='Business websites and ad landing pages, built fast and mobile-first with SEO and tracking set up. Scope and price in writing first. Get a free website audit.',
   eyebrow='Website and landing page development',
   h1='Websites and landing pages that bring enquiries',
   lead='We design and build business websites on WordPress or custom code, and landing pages for Google Ads and Meta Ads. Every page launches fast on mobile, with on-page SEO, forms, WhatsApp buttons and tracking in place.',
   offers=[('Business websites','WordPress or hand-coded HTML, CSS, JavaScript or Next.js. A WordPress site usually takes 5 to 10 working days; a custom-coded site 14 to 21.'),
           ('Landing pages for ads','One page, one goal: hand-coded for speed, matched to your ad, with form, WhatsApp and conversion tracking set up.'),
           ('Redesigns that keep rankings','Old URLs mapped to new pages with 301 redirects, so the pages that already rank on Google keep their place.')],
   extra_faq=('How is a landing page different from a website?','A website has many pages for visitors who browse. A landing page is a single page built for one campaign and one action, such as a form fill, so visitors from an ad are not distracted by menus and other pages.')),
 'app-development': dict(
   svc='app-development', path='/lp/app-development',
   title='Android & iOS App Development Company | Growfiiy',
   desc='Android and iOS apps from one Flutter or React Native codebase, with back end, admin panel and Play Store and App Store launch. Scope and price in writing first.',
   eyebrow='Android and iOS app development',
   h1='Android and iOS apps, planned in phases and launched on both stores',
   lead='We plan, design and build mobile apps for Android and iOS, usually from one cross-platform codebase so you launch on both stores sooner. Every app includes a back end, an admin panel and help publishing on the Play Store and App Store.',
   offers=[('Customer apps','Ordering, booking, loyalty and service request apps for your customers.'),
           ('Business apps','Field staff, sales and delivery apps that connect to your systems.'),
           ('First version for startups','A version one of your app idea, scoped tightly so real users can try it sooner.')],
   extra_faq=None),
 'seo': dict(
   svc='seo', path='/lp/seo',
   title='SEO Services for Growing Businesses | Growfiiy',
   desc='Technical, on-page and local SEO with a plain-language report every month. No ranking promises: we fix what holds your site back and show the work. Free SEO audit.',
   eyebrow='SEO services',
   h1='SEO services that grow enquiries from Google',
   lead='We fix what stops Google from understanding your site, then build the pages and authority that earn rankings for the searches your buyers make. Each month you get a plain-language report of the work done and the movement seen.',
   offers=[('Technical SEO','Indexing, sitemaps, speed, Core Web Vitals, schema and Search Console errors fixed.'),
           ('On-page and content','Titles, headings and pages planned around what your customers actually search for.'),
           ('Local SEO','Google Business Profile and city pages for businesses that serve customers in specific places.')],
   extra_faq=None),
}

def lp_header():
    return f"""<header class="site-header lp-header">
  <div class="wrap nav">
    <span class="brand"><img src="/assets/img/logo.png" alt="Growfiiy" width="87" height="34"></span>
    <div class="nav-right">
      <a class="nav-phone" href="tel:{PHONE_TEL}">{stroke('call')}<span>{PHONE}</span></a>
      <a class="btn btn-primary" href="#enquire">Free audit</a>
    </div>
  </div>
</header>
"""

def lp_footer():
    return f"""<footer class="site-footer lp-footer">
  <div class="wrap">
    <div class="foot-bottom"><span>&copy; <span data-year>2026</span> Growfiiy &middot; Website development, SEO and app development since {FOUNDED} &middot; <a href="tel:{PHONE_TEL}">{PHONE}</a> &middot; <a href="mailto:{EMAIL}">{EMAIL}</a></span><span><a href="/privacy-policy">Privacy policy</a></span></div>
  </div>
</footer>
<a class="wa-float" href="{WA}" target="_blank" rel="noopener" aria-label="Chat with Growfiiy on WhatsApp">{WA_SVG}</a>
<script src="/assets/js/site.js?v={ASSET_V}" defer></script>
</body>
</html>
"""

def build_lp(key):
    L = LP[key]; s = SVC[L['svc']]
    promises = [('Free audit first','Send your website or idea. We reply with a written list of what to fix or build, at no cost.'),
                ('Price in writing','Scope, timeline and price are agreed in a written proposal before any work starts.'),
                ('You own everything','Domain, hosting, store and analytics accounts stay in your name.'),
                ('You approve each step','Nothing moves to the next stage until you sign it off.')]
    prom = ''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in promises[1:])
    offers = ''.join(f'<div class="card"><h3>{E(a)}</h3><p>{E(b)}</p></div>' for a,b in L['offers'])
    inc = ''.join(f'<li>{CHECK}<span>{E(x)}</span></li>' for x in s['included'])
    steps = ''.join(f'<li><h3>{E(a)}</h3><p>{E(b)}</p></li>' for a,b in s['steps'])
    faqs = ([L['extra_faq']] if L['extra_faq'] else []) + s['faqs'][:4]
    timeline = s['timeline'] or 'The timeline depends on your scope and is confirmed in writing in your proposal before work starts.'
    body = f"""{lp_header()}
<main id="main">
<section class="page-hero"><div class="mesh" aria-hidden="true"></div><div class="wrap hero-grid">
  <div data-enter>
    <span class="eyebrow">{E(L['eyebrow'])}</span>
    <h1>{E(L['h1'])}</h1>
    <p class="lead">{E(L['lead'])}</p>
    <ul class="checks" style="margin:20px 0 28px">{''.join(f'<li>{CHECK}<span>{E(a)}</span></li>' for a,_ in promises)}</ul>
    <div class="btn-row"><a class="btn btn-primary" href="#enquire">Get a quote</a><a class="btn btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_SVG} Send a WhatsApp</a></div>
  </div>
  {audit_card(s)}
</div></section>
<section class="section"><div class="wrap">
  <div class="head"><div><h2>What we build for you</h2></div><p>{E(timeline)}</p></div>
  <div class="cards">{offers}</div>
</div></section>
<section class="section soft"><div class="wrap split top">
  <div><h2>What's included</h2><p class="lead">Everything below is listed in your written proposal, so you know exactly what you are paying for.</p></div>
  <ul class="checks">{inc}</ul>
</div></section>
<section class="section"><div class="wrap">
  <div class="head"><div><h2>How we work with you</h2></div><p>Growfiiy has worked with businesses across India and abroad since {FOUNDED}.</p></div>
  <div class="cards">{prom}</div>
</div></section>
<section class="section dark"><div class="wrap">
  <div class="head"><div><h2>How the project runs</h2></div><p>You approve each step before the next one starts.</p></div>
  <ol class="steps">{steps}</ol>
</div></section>
<section class="section soft"><div class="wrap faq-wrap">
  <div><h2>Questions</h2><p>Something else? <a class="tlink" href="{WA}" target="_blank" rel="noopener">Send a WhatsApp</a> or call <a class="tlink" href="tel:{PHONE_TEL}">{PHONE}</a>.</p></div>
  {faq_html(faqs)}
</div></section>
{enquire_section(s['slug'], 'Get a quote', 'Tell us what you need. We reply with questions or next steps, and a written proposal if the project fits.')}
</main>
"""
    write(L['path'].lstrip('/') + '.html', head(L['title'], L['desc'], L['path'], noindex=True) + body + lp_footer())

if __name__ == '__main__':
    build_home(); build_services_hub()
    for s in SERVICES: build_service(s)
    build_about(); build_locations(); build_contact(); build_blog(); build_privacy(); build_404()
    for k in LP: build_lp(k)
    build_seo_files(); build_admin_data()
    print('built', len(PAGES), 'indexable pages')
