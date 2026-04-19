# Portfolio Website (Static + JSON Driven)

A clean, minimal, fully static portfolio website built using only:
- HTML
- CSS
- Vanilla JavaScript

No frameworks, no external UI libraries, and no backend are used.

All content is loaded dynamically from a single `data.json` file, making customization simple and safe for GitHub Pages or Vercel deployment.

## Live Features

- Sidebar profile with section navigation:
  - Home
  - About
  - Experience
  - Projects
  - Skills
  - Education
  - Resume
  - Contact
- Dynamic rendering from `data.json` (single source of truth)
- Smooth scrolling for internal navigation links
- Scroll-aware active section highlighting using Intersection Observer
- Reusable card rendering for experience, projects, and education
- Hero action buttons:
  - Contact Me
  - LinkedIn (auto appears if provided)
  - GitHub (auto appears if provided)
- Embedded resume preview using local PDF file path from JSON
- Responsive layout for desktop and mobile

## Project Structure

```text
portfolio_smg/
  index.html
  style.css
  script.js
  data.json
  profile_image.png
  Shyam_Resume.pdf
  README.md
```

## How It Works

1. `script.js` fetches `data.json`
2. Data is injected into DOM placeholders in `index.html`
3. Lists/cards are generated dynamically with reusable renderer functions
4. Sidebar active state updates based on scroll position via Intersection Observer

## Run Locally

Do not open `index.html` directly with `file://` because browsers block local JSON fetch requests.

Use a local static server:

```bash
cd portfolio_smg
python3 -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

## Customize Content

Edit only `data.json` to update the portfolio.

### Main keys

- `name`
- `role`
- `profileImage`
- `heroGreeting`
- `intro`
- `about`
- `skills` (array)
- `projects` (array)
- `experience` (array)
- `education` (array)
- `resume` (object)
- `contact` (object)

### Resume config

```json
"resume": {
  "file": "Shyam_Resume.pdf",
  "label": "Download Resume",
  "description": "Download my latest resume for backend and software engineering roles."
}
```

Notes:
- Put your resume file in the project folder (or set a valid relative path)
- Example: `"file": "assets/resume.pdf"`

### Social links in hero

The LinkedIn and GitHub buttons appear only if these are present:

```json
"contact": {
  "linkedin": "https://...",
  "github": "https://..."
}
```

## Deployment

### Option 1: GitHub Pages

1. Push this project to a GitHub repository.
2. In repository settings, open **Pages**.
3. Set source to `main` branch (root).
4. Save and wait for deployment.

### Option 2: Vercel

1. Import the GitHub repository into Vercel.
2. Use default static settings:
   - Framework Preset: `Other`
   - Build Command: (empty)
   - Output Directory: (empty)
3. Deploy.

## Code Quality Review Checklist

Before pushing, confirm:

- `data.json` is valid JSON
- `resume.file` path is correct
- `profileImage` path or URL is valid
- all external links open correctly
- mobile layout is readable
- sidebar active section updates while scrolling
- no errors in browser console

## Troubleshooting

### 1) "Unable to load content"
Cause:
- You opened with `file://` instead of a local server.

Fix:
- Run `python3 -m http.server 5500`
- Open `http://localhost:5500`

### 2) Resume preview not showing
Cause:
- Incorrect `resume.file` path or missing file.

Fix:
- Ensure file exists in project
- Match exact case and filename in `data.json`

### 3) Active sidebar highlight feels off
Fix:
- Adjust Intersection Observer `rootMargin`/`threshold` values in `script.js`

## Tech Decisions

- Vanilla JS chosen for portability and simplicity
- JSON-only data source keeps edits non-technical
- Intersection Observer avoids heavy scroll listeners and reduces flicker
- Reusable card renderer keeps code modular and maintainable

## License

Use freely for personal portfolio customization.
