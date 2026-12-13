import re

NUMS = {'a': 1, 'an': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'twelve': 12,
        'fifteen': 15, 'twenty': 20}
NUM_STRICT = r'(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)'
NUM_ANY = r'(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)'
MONTH = r'(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*'
BY_DATE = (r'\bby\s+(?:the\s+)?(?:end of (?:the )?[a-z]+|next [a-z]+|tomorrow|tonight|'
           r'(?:mon|tues|wednes|thurs|fri|satur|sun)day|'
           r'\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?' + MONTH + r'|' + MONTH + r'\s+\d{1,2}(?:st|nd|rd|th)?)')
CUR = r'(?<![a-z])(?:rs\.?|inr|\u20b9|\$|usd|\u20ac|eur)'

PROJECT_TYPES = [
    ('E-commerce platform', [r'online shopping', r'e-?commerce', r'online (store|shop)', r'shopping (platform|site|website|app)']),
    ('Mobile application', [r'mobile app', r'android', r'\bios\b', r'\bapp\b']),
    ('Web application', [r'web ?app', r'web application', r'\bportal\b', r'\bdashboard\b', r'\bplatform\b']),
    ('Website', [r'web ?site', r'landing page', r'web ?page']),
]

FEATURES = [
    ('Contact form', r'contact form'),
    ('Product gallery', r'gallery'),
    ('Services showcase', r'showcase (our |the |my )?services'),
    ('Payment integration', r'payment'),
    ('User login and accounts', r'log ?in|sign ?up|register|user account|authentication'),
    ('Admin panel', r'\badmin'),
    ('Blog', r'\bblog'),
    ('Search', r'\bsearch\b'),
    ('Notifications and reminders', r'notification|reminder'),
    ('Chat', r'\bchat\b'),
    ('Shopping cart and checkout', r'\bcart\b|checkout'),
    ('Tracking feature', r'\btrack(ing|s)?\b'),
]

PURPOSES = [
    ('Product launch', r'product launch|\blaunch'),
    ('Used by students', r'student'),
    ('For a store or business', r'\bstore\b|\bshop\b|\bbusiness\b|\bcompany\b'),
]

VAGUE = [
    (r'\bmodern\b', 'Meaning of "{w}" design',
     'What does "modern" mean to you? Can you share example websites or apps you like?', 'HIGH'),
    (r'\b(simple|minimal|minimalist)\b', 'Meaning of "{w}" interface',
     'What does "simple" mean for you? Which features must be very easy to use?', 'MEDIUM'),
    (r'\b(clean|professional|nice|attractive|beautiful|stylish|trendy|creative|premium)\b', 'Meaning of "{w}" style',
     'Can you describe the look and feel you want, or share a few examples?', 'MEDIUM'),
    (r'\b(user[- ]friendly|easy to use)\b', 'Meaning of "{w}"',
     'What does "user-friendly" mean for your users?', 'MEDIUM'),
    (r'\b(etc|and so on)\b', 'Incomplete list ("{w}")',
     'Can you list every feature you need?', 'MEDIUM'),
]

URGENT = r'\b(quickly|asap|as soon as possible|urgent|urgently|immediately)\b'

RULES = [
    (None, r'audience|target|customers?|users?|students?|clients?|visitors?|teachers?|patients?|employees?|shoppers?',
     'Target audience', 'Who will use this? Please describe the target audience.', 'MEDIUM'),
    (None, r'logo|brand|colou?r|theme|figma|mockup|wireframe|style',
     'Branding and design references', 'Do you have a logo, brand colours or example designs you like?', 'MEDIUM'),
    (None, r'react|wordpress|shopify|wix|php|python|django|flask|node|laravel|flutter|java|angular|vue|tech stack|framework',
     'Preferred technology', 'Do you have any preferred technology or platform?', 'LOW'),
    (None, r'maintenance|after launch|support|updates',
     'Post-launch maintenance and support', 'Do you need maintenance or support after launch?', 'LOW'),
    (['Website', 'Web application', 'E-commerce platform'], r'content|copy|images?|photos?|text',
     'Who provides the content (text, images)', 'Will you provide the text and images, or should we create them?', 'MEDIUM'),
    (['Website', 'Web application', 'E-commerce platform'], r'hosting|\bhost\b|server|deploy',
     'Hosting provider', 'Do you already have a hosting provider?', 'MEDIUM'),
    (['Website', 'Web application', 'E-commerce platform'], r'domain',
     'Domain details', 'Do you already own a domain name?', 'MEDIUM'),
    (['Website', 'Web application', 'E-commerce platform'], r'\bseo\b|search engine',
     'SEO requirements', 'Do you require SEO optimisation?', 'LOW'),
    (['Mobile application'], r'android|\bios\b|iphone|cross[- ]platform|both platforms',
     'Target platform (Android / iOS)', 'Should the app work on Android, iOS or both?', 'HIGH'),
    (['Mobile application'], r'log ?in|sign ?up|account|register',
     'User accounts and login', 'Do users need to create accounts and log in?', 'MEDIUM'),
    (['Mobile application'], r'database|backend|cloud|offline|sync',
     'Data storage (online or offline)', 'Where should the data be stored? Should the app work offline?', 'MEDIUM'),
    (['Mobile application'], r'play store|app store|publish',
     'App store publishing', 'Should we publish the app on the Play Store or App Store?', 'LOW'),
    (['E-commerce platform'], r'razorpay|stripe|paypal|paytm|upi|gateway',
     'Payment gateway provider', 'Which payment gateway do you prefer (for example Razorpay, Stripe, UPI)?', 'HIGH'),
    (['E-commerce platform'], r'\d+\s+products?|catalog',
     'Number of products', 'How many products will be listed?', 'MEDIUM'),
    (['E-commerce platform'], r'\badmin',
     'Admin panel for products and orders', 'Do you need an admin panel to manage products and orders?', 'MEDIUM'),
    (['E-commerce platform'], r'shipping|delivery',
     'Shipping and delivery', 'How will shipping and delivery work?', 'MEDIUM'),
    (['E-commerce platform'], r'log ?in|sign ?up|account|register',
     'Customer accounts', 'Should customers create accounts and log in?', 'MEDIUM'),
]

ORDER = {'HIGH': 0, 'MEDIUM': 1, 'LOW': 2}


def sentences(text):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+|\n+', text) if s.strip()]


def search(pattern, sents):
    for s in sents:
        m = re.search(pattern, s, re.I)
        if m:
            return m, s
    return None, None


def to_int(w):
    w = w.lower()
    return int(w) if w.isdigit() else NUMS.get(w, 1)


def extract_deadline(sents):
    for p in [r'\b(?:in|within)\s+' + NUM_ANY + r'[\s-]*(day|week|month)s?\b',
              r'\b' + NUM_STRICT + r'[\s-]*(day|week|month)s?\b']:
        m, s = search(p, sents)
        if m:
            n = to_int(m.group(1))
            unit = m.group(2).lower()
            return str(n) + ' ' + unit + ('' if n == 1 else 's'), s
    m, s = search(BY_DATE, sents)
    if m:
        return m.group(0), s
    return None, None


def extract_budget(sents):
    pats = [CUR + r'\s?\d[\d,]*(?:\.\d+)?\s?(?:k|lakhs?|lacs?|crores?)?',
            r'\d[\d,]*(?:\.\d+)?\s?(?:k|lakhs?|lacs?)?\s?(?:rupees|inr|dollars|usd)']
    for p in pats:
        m, s = search(p, sents)
        if m:
            approx = bool(re.search(r'around|approx|about|roughly', s, re.I))
            return m.group(0).strip(), s, approx
    return None, None, False


def detect_type(sents):
    for label, pats in PROJECT_TYPES:
        for p in pats:
            m, s = search(p, sents)
            if m:
                return label, s
    return None, None


def analyze_message(message):
    text = message.strip()
    sents = sentences(text)
    confirmed, unclear, missing = [], [], []

    ptype, ev = detect_type(sents)
    if ptype:
        confirmed.append({'text': 'Project type: ' + ptype, 'evidence': ev})
    else:
        missing.append({'text': 'Type of project (website, mobile app, web app)',
                        'question': 'What type of project do you need (website, mobile app, web app)?',
                        'priority': 'HIGH'})

    for label, p in FEATURES:
        m, s = search(p, sents)
        if m:
            confirmed.append({'text': 'Feature: ' + label, 'evidence': s})

    for label, p in PURPOSES:
        m, s = search(p, sents)
        if m:
            confirmed.append({'text': 'Purpose: ' + label, 'evidence': s})

    m, s = search(r'\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:static\s+|main\s+)?pages?\b', sents)
    pages_found = bool(m)
    if m:
        confirmed.append({'text': 'Number of pages: ' + str(to_int(m.group(1))), 'evidence': s})

    deadline, dev = extract_deadline(sents)
    if deadline:
        confirmed.append({'text': 'Deadline: ' + deadline, 'evidence': dev})

    budget, bev, approx = extract_budget(sents)
    if budget:
        confirmed.append({'text': 'Budget: ' + budget, 'evidence': bev})
        if approx:
            unclear.append({'text': 'Budget is approximate (' + budget + ')', 'evidence': bev,
                            'question': 'Is ' + budget + ' a fixed maximum or can it change?',
                            'priority': 'MEDIUM'})

    seen = set()
    for p, label, q, pr in VAGUE:
        m, s = search(p, sents)
        if m and label not in seen:
            seen.add(label)
            unclear.append({'text': label.replace('{w}', m.group(0).lower()), 'evidence': s,
                            'question': q, 'priority': pr})

    m, s = search(URGENT, sents)
    if m and not deadline:
        unclear.append({'text': 'Urgency ("' + m.group(0).lower() + '") without an exact deadline', 'evidence': s,
                        'question': 'What is the exact deadline date?', 'priority': 'HIGH'})
    elif not deadline:
        missing.append({'text': 'Project deadline', 'question': 'When do you need the project completed?',
                        'priority': 'HIGH'})

    if not budget:
        m, s = search(r'\bbudget\b', sents)
        if m:
            unclear.append({'text': 'Budget mentioned but no amount given', 'evidence': s,
                            'question': 'What is your expected budget range?', 'priority': 'HIGH'})
        else:
            missing.append({'text': 'Budget information', 'question': 'What is your expected budget range?',
                            'priority': 'HIGH'})

    if ptype == 'Website' and not pages_found:
        missing.append({'text': 'Number of pages', 'question': 'How many pages should the website contain?',
                        'priority': 'HIGH'})

    for applies, p, label, q, pr in RULES:
        if applies and ptype not in applies:
            continue
        if not re.search(p, text, re.I):
            missing.append({'text': label, 'question': q, 'priority': pr})

    questions, qseen = [], set()
    for item in unclear + missing:
        if item['question'] not in qseen:
            qseen.add(item['question'])
            questions.append({'question': item['question'], 'priority': item['priority']})
    questions.sort(key=lambda x: ORDER[x['priority']])

    base = {
        'Website': ['Responsive website design', 'Development of all website pages'],
        'E-commerce platform': ['Online store design', 'Product catalogue and ordering system'],
        'Mobile application': ['Mobile app UI design', 'Mobile app development'],
        'Web application': ['Web application design', 'Web application development'],
    }
    deliverables = list(base.get(ptype, ['Project design', 'Project development']))
    for c in confirmed:
        if c['text'].startswith('Feature: '):
            deliverables.append('Implement ' + c['text'][9:].lower())
    deliverables += ['Testing and bug fixing', 'Deployment and handover']

    total = len(confirmed) + len(unclear) + len(missing)
    score = round(100 * len(confirmed) / total) if total else 0

    return {
        'project_type': ptype,
        'confirmed': confirmed,
        'unclear': unclear,
        'missing': missing,
        'deadline': deadline,
        'budget': budget,
        'questions': questions,
        'deliverables': deliverables,
        'clarity_score': score,
    }