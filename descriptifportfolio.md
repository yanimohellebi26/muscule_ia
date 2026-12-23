# NUTRI-MIND — Meal and workout planner for students on a budget

## Description

Web app for students who lift on a tight budget. From a profile (no account), it computes calorie and macro targets, plans a week of meals around the weekly budget, derives the shopping list and generates a workout programme for the available equipment.

## How it works

- Targets: Mifflin-St Jeor equation, every step shown on screen.
- Food data: 55 foods from the Anses Ciqual 2025 table; 12 prices from INSEE, 43 labelled as estimates. The macros and cost of the 30 recipes are computed from it.
- Planner: deterministic greedy heuristic with repair steps, then simulated annealing to lower the checkout total (whole packs). Checked offline against an exact integer program (HiGHS): on a control grid of 960 profiles, wrongly refused budgets fell from 188 to 7.
- The budget is compared with the food eaten; the checkout total, often higher, is shown next to it.
- Free-text requests: a serverless function asks Gemini 3.5 Flash-Lite for structured edits, then validates them (known ids only, budget must appear in the request). No displayed number comes from the model.
- In the live demo Gemini reads the request, and local rules add any exclusion it missed. On 50 test requests, that leaves 1 missed exclusion out of 27, against 4 for the rules alone and 5 for Gemini alone. If the service is down, the rules work alone and the screen says so.
- Data stays in the browser (localStorage). A visitor mode shows a full example without writing anything.

## Tech stack

React 19, React Router 7, Create React App, CSS, SVG charts, Vercel Functions, Jest, Playwright, GitHub Actions

## Links

- Demo: https://muscule-ia.vercel.app
- Code: https://github.com/yanimohellebi26/muscule_ia
