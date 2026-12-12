---
title: 'Why I build small browser tools'
description: 'What Zyankov.eu is for, why each tool does one job, runs in your browser and needs no account, and what comes next on the site.'
date: 2026-11-04
updated: 2026-12-11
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
2. **It runs in your browser.** The letters you type and the measurements you enter are not sent to a server. Below is what that means in practice, and where it stops.
3. **No account.** Nothing to sign up for, nothing to remember. The site has no accounts and sets no first-party cookies.
4. **Show the assumptions.** Every calculator explains its formula and its limits, because an estimate is only useful if you know what it assumes.
5. **Keep it maintained.** Small tools still need care: tests, fixes and updates when something changes.

## What is on the site now

Zyankov.eu has grown into four groups of tools. Letterwell has a word finder, Wordle, crossword and Spelling Bee solvers and a daily word game. BuildCalc has English-language building-material calculators and guides. A set of Bulgarian calculators covers everyday sums (VAT, leva to euro, loan payments, dates) and home projects (laminate, plaster, tile adhesive, electricity cost). The blog explains the maths behind them.

## How the numbers are checked

Every number that comes from outside has a source link and a checked date on its page. Our own estimates are labelled as estimates. Each calculator is built around an example worked by hand first, and the tests must reproduce it. Where a manufacturer publishes its own figure, that figure is used; where none exists, the page says so instead of guessing. The [About BuildCalc](/calculators/about/) page describes the process in more detail.

## What the rules look like in a real tool

Three examples, so the rules are something you can check and not just a promise.

**A calculator with the formula in plain sight.** The [loan payment calculator](/loan-calculator/) shows its formula above the result: payment = P × r ÷ (1 − (1 + r)^−n), where r is the annual rate divided by 12 and n is the number of months. For a 25,000 loan at 7% a year over 5 years, that gives 495.03 a month, 29,701.80 over 60 payments and 4,701.80 of interest. You can redo that sum with any calculator. The page links the sources for the formula (a university note on amortization and the US consumer finance regulator's explanation of APR) and says what is left out: fees, insurance and taxes.

**A building estimate with a labelled source.** The [BuildCalc concrete calculator](/calculators/concrete-calculator/) turns length, width and thickness into cubic feet and then cubic yards (divide by 27). A 10 × 10 ft slab 4 in thick is 100 × 4 ÷ 12 = 33.33 cubic feet, about 1.23 cubic yards. The bag count uses the manufacturer's own figure of about 0.60 cubic feet for an 80 lb bag of QUIKRETE mix 1101, so the same slab needs 56 bags before any waste. Other brands yield differently, and the page says so.

**A word tool that searches on your device.** [Letterwell](/letterwell/) downloads a word list from this site when you open it, and the matching then happens in your browser, so the letters you type are not sent to the site. Its [Spelling Bee helper](/letterwell/spelling-bee-solver/) shows a table of hints first and reveals the words only when you press the button.

## What stays in your browser, and what does not

"Runs in your browser" is easy to overstate, so here is the exact picture, taken from the [privacy page](/privacy/).

- **Your input is not sent to the site.** The site owner does not receive calculator inputs or word searches through an application backend. Like any website, the hosting provider may keep ordinary request logs, such as the address of the page you asked for.
- **A few things are saved on your device.** Your theme, your units in BuildCalc, the daily game's progress and statistics, and two lists used by the homepage: `zyankov-recent` holds the addresses of the last twelve tool pages you opened, and `zyankov-favourites` holds the tools you starred. They stay in your browser's local storage and are not sent to the site owner. Clearing the site's data removes them.
- **Share links are different.** The "Share link" buttons put the values you entered into the web address, so anyone who gets the link can read them. Use them only when you are comfortable with that.
- **Analytics are on.** The site uses Umami to count visits and a few anonymous actions, such as using a tool or pressing a share button. The events carry names and categories, never the letters, measurements or amounts you enter.
- **Advertising is separate.** The site is set up for Google AdSense. If Google's script is loaded on a content page, Google and its partners may process technical data and use their own cookies, and a consent message appears where the law requires one. The site itself sets no advertising cookies.

## What comes next

New articles will explain the maths behind the calculators and the techniques behind word games, with examples you can check in the tools. New tools will follow the same rules. If there is something you would find useful, write to me at [hello@zyankov.eu](mailto:hello@zyankov.eu).

## Sources

Checked on 11 December 2026. The behaviour described above is taken from this site's own code and its [privacy page](/privacy/); the figures come from the calculators linked above and are our own arithmetic on the sources below.

- [Math Central, University of Regina: the amortization payment formula](https://mathcentral.uregina.ca/QandQ/topics/amortization)
- [CFPB: the difference between a loan's interest rate and its APR](https://www.consumerfinance.gov/ask-cfpb/what-is-an-apr-en-733/)
- [AJ Design: worked example, 25,000 at 7% for 5 years, about 495.03 a month](https://ajdesigner.com/loan/)
- [QUIKRETE Concrete Mix 1101 data sheet: an 80 lb bag yields approximately 0.60 cu ft](https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf)
- One cubic yard is 27 cubic feet (3 × 3 × 3 ft); the slab volume is our own arithmetic.
