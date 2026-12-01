---
title: 'Why I build small browser tools'
description: 'What Zyankov.eu is for, why each tool does one job, runs in your browser and needs no account, and what comes next on the site.'
date: 2026-11-04
updated: 2026-12-01
lang: en
tags: [about, projects]
draft: false
---

Most of my working life has gone into large web applications: systems with many screens, many users and many years of history. That work is satisfying, but it is rarely something you can show to a friend and say "try this".

Zyankov.eu is the opposite. Each project here does one clear job:

- **Letterwell** answers the question every word game raises: which words can you make from these letters, and how many points are they worth? It works in English and Bulgarian.
- **BuildCalc** answers the questions every home project raises: how much concrete, how many boxes of tile, how many tins of paint?

## The rules I follow

1. **One tool, one job.** No dashboards, no feature lists. Open the page and use it.
2. **It runs in your browser.** The letters you type and the measurements you enter are not sent to a server.
3. **No account.** Nothing to sign up for, nothing to remember.
4. **Show the assumptions.** Every calculator explains its formula and its limits, because an estimate is only useful if you know what it assumes.
5. **Keep it maintained.** Small tools still need care: tests, fixes and updates when something changes.

## What is on the site now

Zyankov.eu has grown into four groups of tools. Letterwell has a word finder, Wordle, crossword and Spelling Bee solvers and a daily word game. BuildCalc has English-language building-material calculators and guides. A set of Bulgarian calculators covers everyday sums (VAT, leva to euro, loan payments, dates) and home projects (laminate, plaster, tile adhesive, electricity cost). The blog explains the maths behind them.

## How the numbers are checked

Every number that comes from outside has a source link and a checked date on its page. Our own estimates are labelled as estimates. Each calculator is built around an example worked by hand first, and the tests must reproduce it. Where a manufacturer publishes its own figure, that figure is used; where none exists, the page says so instead of guessing. The [About BuildCalc](/calculators/about/) page describes the process in more detail.

## What is measured

Calculations run in your browser. The site uses Umami analytics to count visits and a few actions, such as sharing a result, and what you type into a calculator is not part of that. The [privacy page](/privacy/) lists what is recorded.

## What comes next

New articles will explain the maths behind the calculators and the techniques behind word games, with examples you can check in the tools. New tools will follow the same rules. If there is something you would find useful, write to me at [hello@zyankov.eu](mailto:hello@zyankov.eu).
