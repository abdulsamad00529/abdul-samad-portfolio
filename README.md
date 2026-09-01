# Abdul Samad: AI/ML Engineer Portfolio

![Status](https://img.shields.io/badge/Status-Live-brightgreen)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue)

A premium, multi-page portfolio built on real production work: a live e-commerce platform, an agentic business OS, client builds, and a final year computer vision project. Dark cobalt theme, restrained scroll animations, a custom SVG mark, zero external JS frameworks.

---

## What's inside

- **Seven pages, zero build step**: plain HTML, CSS, and JS, deploys straight to GitHub Pages
- **Five flagship case studies**: INFILOFT, AI Employee OS, Clinic Lead Generation System, Gym Management System, and the final year surveillance project, each with problem, solution, and role
- **Filterable project grid**: filter the open source builds by AI/ML, Computer Vision, Automation, or Client Work
- **Real timeline**: an experience page built from an actual CV, not placeholder dates
- **Scroll reveals**: staggered fade ups triggered by IntersectionObserver
- **Animated counters**: stats count up on scroll into view, using only real, verifiable numbers
- **Custom SVG mark**: a hexagonal chip outline with circuit node traces, used in the nav, hero, and favicon
- **Accessible by default**: skip link, visible focus states, semantic headings, alt text, and full `prefers-reduced-motion` support

---

## Pages

1. **Home**: hero, positioning statement, stat counters, three featured case studies, focus areas, CTA
2. **About**: introduction, current roles, strengths, education snapshot
3. **Experience**: full timeline across CodeCelix, FlyRank, INFILOFT, client projects, and the final year project
4. **Projects**: five flagship case studies plus a filterable grid of open source repos
5. **Skills**: eight categories (languages, AI/ML, LLMs and agents, backend, databases, infrastructure, integrations, tools)
6. **Education & Certifications**: full academic history plus verified certificate links
7. **Contact**: email, phone, GitHub, LinkedIn, and a form ready to connect to a backend

---

## Case studies featured

| # | Project | Domain | Stack |
|---|---------|--------|-------|
| 1 | [INFILOFT](https://infiloft.com) | Full-Stack, Live Production | Django, Next.js x2, PostgreSQL, Redis, Nginx |
| 2 | [AI Employee OS](https://github.com/abdulsamad00529/AI-Employee-OS) | Agentic AI, Automation | Node.js/Express, Next.js, Groq Llama 3.3, n8n |
| 3 | Clinic Lead Generation System | AI Automation, Client Work | n8n, Groq, Google Maps/Places API, WhatsApp Cloud API |
| 4 | Gym Management System | Full-Stack, Client Work | React, Node.js, PostgreSQL, Prisma, Socket.IO |
| 5 | AI-Powered Video Surveillance & Analytics | Computer Vision, Final Year Project | YOLOv8, DeepSORT, OpenCV, Flask, WebRTC |

Plus a filterable grid of open source repos: FashionHub, ZAIQA, TempoVis, the research agent and RAG chatbot, the stock forecaster and object detection app, and the sentiment analyzer / resume screener / caption generator set.

---

## Quick start

```bash
git clone https://github.com/abdulsamad00529/abdul-samad-portfolio.git
cd abdul-samad-portfolio
python3 -m http.server 8000
```

Then open `http://localhost:8000`. No build step, no `npm install`. Opening `index.html` directly in a browser also works.

---

## Deploy to GitHub Pages

```bash
git add .
git commit -m "Update portfolio"
git push origin main
```

Then go to Settings, then Pages, set Source to `main` and `/root`, and save.

Live at: `https://abdulsamad00529.github.io/abdul-samad-portfolio`

---

## Tech

- HTML5, CSS3, vanilla JavaScript
- Google Fonts: Fraunces (display), Inter (body), JetBrains Mono (labels)
- IntersectionObserver for scroll reveals and counters
- CSS custom properties for the full design token system
- Zero external JS libraries or frameworks

---

## Structure

```
portfolio/
├── index.html
├── about.html
├── experience.html
├── projects.html
├── skills.html
├── education.html
├── contact.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── icons/
│   │   ├── mark.svg
│   │   └── favicon.svg
│   ├── images/
│   └── Abdul-Samad-Resume.pdf   (add this file, see below)
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
└── js/
    ├── main.js
    ├── animations.js
    └── projects.js
```

---

## Things still needed

1. **Résumé PDF**: add it at `assets/Abdul-Samad-Resume.pdf`. Every download button already points there.
2. **Contact form backend**: `contact.html` posts to a placeholder Formspree URL. Sign up at formspree.io, create a form, and replace `YOUR_FORM_ID` in the form's `action` attribute. The email and phone links work regardless.
3. **DeepLearning.AI certificate link**: the Prompt Engineering credential on the Education page needs a public verification URL.
4. **Gym Management System repo link**: the case study references a GitHub repo that isn't linked yet, send the URL and it'll be wired in.
5. **OG cover image**: `index.html` references `assets/images/og-cover.png` for social previews (1200x630px). Add one or remove the `og:image` and `twitter:image` tags.

---

## Contact

**Abdul Samad**
- Email: rauf.mughal8930@gmail.com
- Phone: +92 311 5471710
- GitHub: [@abdulsamad00529](https://github.com/abdulsamad00529)
- LinkedIn: [abdulsamad-ai](https://www.linkedin.com/in/abdulsamad-ai)

---

MIT License. Built by Abdul Samad.
