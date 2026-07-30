import copy
import docx
from docx.shared import Pt
from docx.text.paragraph import Paragraph

doc = docx.Document('working.docx')
paras = doc.paragraphs

def clear_runs(p):
    for r in list(p.runs):
        r._element.getparent().remove(r._element)

def add_seg(p, text, bold, tmpl):
    r = p.add_run(text)
    if tmpl is not None and tmpl.font.name:
        r.font.name = tmpl.font.name
    else:
        r.font.name = 'Calibri'
    if tmpl is not None and tmpl.font.size:
        r.font.size = tmpl.font.size
    else:
        r.font.size = Pt(10)
    if bold is not None:
        r.bold = bold
    return r

def set_text(p, segments):
    tmpl = p.runs[0] if p.runs else None
    clear_runs(p)
    for seg in segments:
        if seg[0] == 'TAB':
            r = p.add_run()
            r.font.name = tmpl.font.name if tmpl else 'Calibri'
            r.font.size = tmpl.font.size if tmpl else Pt(10)
            r.add_tab()
        else:
            text, bold = seg
            add_seg(p, text, bold, tmpl)

def wrap(elem, parent_paragraph):
    return Paragraph(elem, parent_paragraph._parent)

# --- capture references ---
p_skills_bar   = paras[3]
p_blank4       = paras[4]
p_edu_header   = paras[5]
p_skills_header= paras[12]
p_skill13 = paras[13]; p_skill14 = paras[14]; p_skill15 = paras[15]
p_skill16 = paras[16]; p_skill17 = paras[17]
p_projects_header = paras[19]
p_proj_title1 = paras[20]
p_proj_b1 = paras[21]; p_proj_b2 = paras[22]; p_proj_b3 = paras[23]
p_blank24 = paras[24]
p_proj_title2 = paras[25]
p_proj_b4 = paras[26]; p_proj_b5 = paras[27]
p_exp_header = paras[29]
p_job1_b1 = paras[31]; p_job1_b2 = paras[32]; p_job1_b3 = paras[33]
p_blank34 = paras[34]
p_job2_b1 = paras[36]; p_job2_b2 = paras[37]; p_job2_b3 = paras[38]
p_edu1 = paras[6]  # tab-stop mixed-run template for title/date lines

# =================== A. Skills bar ===================
set_text(p_skills_bar, [
    ("PRODUCT DESIGN | UX/UI DESIGN WITH FIGMA | WIREFRAMING & PROTOTYPING | USER RESEARCH & USABILITY TESTING | DESIGN SYSTEMS & INTERACTION DESIGN", True)
])

# =================== B. Insert SUMMARY section ===================
summary_header_elem = copy.deepcopy(p_edu_header._p)
p_edu_header._p.addprevious(summary_header_elem)
summary_header_p = wrap(summary_header_elem, p_edu_header)
set_text(summary_header_p, [("SUMMARY", True)])

summary_body_elem = copy.deepcopy(p_skill13._p)
summary_header_elem.addnext(summary_body_elem)
summary_body_p = wrap(summary_body_elem, p_edu_header)
set_text(summary_body_p, [(
    "Product Designer with hands-on experience designing end-to-end user experiences across web and dashboard "
    "products. Skilled in translating research and requirements into wireframes, interactive Figma prototypes, "
    "and polished high-fidelity UI shipped to 500+ healthcare providers. Combines visual design, information "
    "architecture, and usability thinking with the technical fluency to hand off pixel-perfect specs to engineering. "
    "Currently pursuing an M.S. in Computer Science (Product Management concentration) at Pace University.", False)])

summary_blank_elem = copy.deepcopy(p_blank4._p)
summary_body_elem.addnext(summary_blank_elem)

# =================== C. Design & Technical Skills ===================
set_text(p_skills_header, [("DESIGN & TECHNICAL SKILLS", True)])
set_text(p_skill13, [
    ("Design & Prototyping Tools: ", True),
    ("Figma (Wireframing, Interactive Prototyping, Auto Layout, Component Libraries, Design Systems), Canva", False)
])
set_text(p_skill14, [
    ("UX Process & Research: ", True),
    ("User Research, Usability Testing, User Flows & Journey Mapping, Information Architecture, Rapid Prototyping, Iterative Design, A/B Testing", False)
])
set_text(p_skill15, [
    ("Front-End & Design Handoff: ", True),
    ("React.js, HTML, CSS, JavaScript, Responsive Design, Design-to-Developer Handoff", False)
])
set_text(p_skill16, [
    ("Data & Analytics: ", True),
    ("SQL, Python, Tableau, Power BI, Statistical Analysis, User Segmentation, KPI Design", False)
])
set_text(p_skill17, [
    ("Collaboration & PM Tools: ", True),
    ("Jira, Confluence, Miro, Google Analytics, MS Office", False)
])

# =================== D. Product Design Projects ===================
set_text(p_projects_header, [("PRODUCT DESIGN PROJECTS", True)])

title_tpl = copy.deepcopy(p_proj_title1._p)
bullet_tpl = copy.deepcopy(p_proj_b1._p)
blank_tpl = copy.deepcopy(p_blank24._p)

old_project_elems = [p_proj_title1._p, p_proj_b1._p, p_proj_b2._p, p_proj_b3._p,
                      p_blank24._p, p_proj_title2._p, p_proj_b4._p, p_proj_b5._p]
for e in old_project_elems:
    e.getparent().remove(e)

def make_title(text, date):
    e = copy.deepcopy(title_tpl)
    p = wrap(e, p_projects_header)
    set_text(p, [(text, True), ('TAB', None), (date, False)])
    return e

def make_bullet(text):
    e = copy.deepcopy(bullet_tpl)
    p = wrap(e, p_projects_header)
    set_text(p, [(text, False)])
    return e

def make_blank():
    return copy.deepcopy(blank_tpl)

projects = [
    ("Smart Watchlist — Content Discovery Platform", "Mar 2026", [
        "Designed and launched a Netflix-inspired content discovery platform end-to-end in Figma — wireframed core user flows and built interactive prototypes for a 10,000+ title catalog with 4+ advanced filters (genre, language, popularity, timeframe), then shipped the UI in React.js with sub-2-second load times.",
        "Designed and prototyped 5 core feature flows — personalized watchlist, ML-powered recommendations, trailer previews, & intelligent search — validating each through iterative Figma prototypes, achieving 85% user engagement & a 60% improvement in discoverability."
    ]),
    ("CareSignal — Predictive HCP & Patient Engagement Platform", "Jul 2026", [
        "Designed the end-to-end UX for a predictive intelligence dashboard in Figma, wireframing information hierarchy & prototyping data visualizations for a risk-scoring model (AUC 0.683) surfaced to commercial teams across 620 HCPs monthly.",
        "Designed & A/B tested a personalized refill-reminder nudge experience, iterating on prototype copy, layout, & interaction flow to lift 30-day adherence by 9.35 points (+15.3% relative, p < 0.0001, n = 3,000)."
    ]),
    ("E-commerce Women's Clothing Review Analysis (Tableau Public)", "June 2024", [
        "Designed an interactive Tableau dashboard interface analyzing 23,000+ customer reviews, applying visual hierarchy & information design principles to surface actionable insights for product & marketing teams.",
        "Designed a product segmentation matrix visualization to classify items by popularity vs. rating, using color & layout to highlight “Hidden Gem” products & flag low-rated items at a glance."
    ]),
]

anchor = p_projects_header._p
for i, (title, date, bullets) in enumerate(projects):
    t_elem = make_title(title, date)
    anchor.addnext(t_elem); anchor = t_elem
    for b in bullets:
        b_elem = make_bullet(b)
        anchor.addnext(b_elem); anchor = b_elem
    if i < len(projects) - 1:
        bl_elem = make_blank()
        anchor.addnext(bl_elem); anchor = bl_elem

# =================== E. Professional experience bullets ===================
set_text(p_job1_b1, [(
    "Designed and built interactive Tableau dashboards & Excel forecasting models with clear visual hierarchy, "
    "consolidating global sales, shipment, & warehouse data into a single, intuitive interface for real-time "
    "visibility into product movement.", False)])
set_text(p_job1_b2, [(
    "Designed inventory heatmaps, sales-quintile views, & predictive reorder-model visualizations integrating "
    "point-of-sale, shipping, & supplier data — used daily by procurement, sales, & supply chain teams.", False)])
set_text(p_job1_b3, [(
    "Delivered executive-facing reports & competitive trend analysis across 5 international markets, using data "
    "visualization design to directly inform product & sourcing roadmap decisions, reducing unsold inventory & "
    "optimizing reorder cycles.", False)])

set_text(p_job2_b1, [(
    "Designed high-fidelity UI prototypes in Figma for a drug dosage dashboard for a US pharmaceutical client — "
    "wireframed core workflows & built interactive click-through prototypes that were translated into a shipped "
    "React.js application for real-time patient data tracking across 500+ healthcare providers.", False)])
set_text(p_job2_b2, [(
    "Designed a Patient & Potential Survey dashboard for a Japanese pharma client, creating wireframes & Figma "
    "prototypes that guided the React.js build & Veeva MyInsights integration, empowering 200+ medical reps to "
    "analyze HCP feedback & boosting drug-preference insights by 40%.", False)])
set_text(p_job2_b3, [(
    "Partnered with engineering, QA, & client stakeholders to translate business requirements into user flows & "
    "design specs, maintaining design consistency across dashboards while leading Agile/Scrum design reviews "
    "across 3 time zones & reducing time-to-market by 25%.", False)])

# =================== F. Certifications ===================
last_elem = p_job2_b3._p
cert_blank = copy.deepcopy(p_blank34._p)
last_elem.addnext(cert_blank); anchor = cert_blank

cert_header_elem = copy.deepcopy(p_exp_header._p)
anchor.addnext(cert_header_elem); anchor = cert_header_elem
cert_header_p = wrap(cert_header_elem, p_exp_header)
set_text(cert_header_p, [("CERTIFICATIONS", True)])

def make_cert_title(text, date):
    e = copy.deepcopy(p_edu1._p)
    p = wrap(e, p_exp_header)
    set_text(p, [(text, True), ('TAB', None), (date, False)])
    return e

def make_cert_desc(text):
    e = copy.deepcopy(p_skill13._p)
    p = wrap(e, p_exp_header)
    set_text(p, [(text, False)])
    return e

certs = [
    ("BCG — Introduction to Strategy Consulting Job Simulation (Forage) | Certificate", "Jul 2026",
     "Completed practical tasks in challenging mental models and structured problem-solving frameworks."),
    ("Siemens Mobility — Project Manager Job Simulation (Forage) | Certificate", "Jul 2026",
     "Completed practical tasks in developing KPIs and managing project dashboards."),
]

for title, date, desc in certs:
    t_elem = make_cert_title(title, date)
    anchor.addnext(t_elem); anchor = t_elem
    d_elem = make_cert_desc(desc)
    anchor.addnext(d_elem); anchor = d_elem

doc.save('Pritha_Arora_Product_Designer_Resume.docx')
print("saved")
