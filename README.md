# SpecCraft AI PRD Engine

> A PRD should settle scope, not record that a meeting happened.

SpecCraft is a specification workspace for drafting and refining product requirements, user needs, scope, acceptance criteria and API contracts in one structured document, so engineering, design and stakeholders argue about the same text. It is a structured editor with a live readiness score, it does not write the spec for you.

🚀 **Live Interactive Demo:** [Launch App](https://speccraft.productbyronee.me)  
🌐 **Full Executive Portfolio:** [productbyronee.me](https://productbyronee.me)

![SpecCraft workspace showing product overview, acceptance criteria, API contracts and live readiness score 50](docs/preview-desktop.jpg)

![Phone preview](docs/preview-phone.jpg)

## Who it is for

Product managers and founders writing PRDs for AI features, where behaviour, evals and failure cases belong in the spec from the start.

## What it does

- Spec editor, product overview, goal and target audience, saved automatically in the session.
- Acceptance criteria list, each criterion testable, not aspirational.
- API contracts section, endpoints, summaries and input contracts in the same document.
- Live readiness score and developer readiness matrix, title, goal, audience and API surface checked as you type.
- Export and reset controls in the header.
- Light and dark themes (saved choice wins, else your system setting), WCAG AA text in both, 44px controls, and stored documents repaired on load so a malformed session can never break the editor or push the readiness score outside 0 to 100.

## What to try first

1. Start from the user problem, not the feature list.
2. Tighten scope and acceptance criteria until each one is testable.
3. Export the draft for review and watch the readiness score move.

## Status

Free interactive demo, no sign-up, no payments. Premium help is enquiry only via [productbyronee.me](https://productbyronee.me).

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Tech stack

React, TypeScript, Tailwind CSS and Vite.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, keep changes focused, and describe how you tested them. Never commit secrets, API keys or personal information.

## Licence

MIT, see [LICENSE](LICENSE).
