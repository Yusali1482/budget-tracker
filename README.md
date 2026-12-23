# Personal Budget Tracker

This is a small personal budget tracker built with plain HTML, CSS, and JavaScript. You can add income and expenses, see your totals in pounds, filter the list, and keep everything saved in the browser.

It is a beginner project. The code is meant to be readable, so each part should be easy to follow and explain.

## What it does

- Add an income or expense with a description, amount in £, category, and date
- Show Total Income, Total Expenses, and Current Balance
- List entries newest first, with a Delete button on each one
- Filter by All, Income, or Expenses, and by category
- Save entries in `localStorage`, so they are still there after a refresh
- Clear every entry with a confirmation prompt

## How to run it

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

There is no install step, no npm, and no build tool. Opening the file is enough.

## What this practises

- **HTML forms** for collecting the description, amount, category, date, and type
- **CSS layout** with a simple card design that stacks on smaller screens
- **JavaScript DOM manipulation** to add, show, filter, and delete entries
- **`localStorage`** to keep the list saved in the browser

## Files

- `index.html` — the page structure
- `styles.css` — the layout and colours
- `app.js` — the budget logic
- `README.md` — this file

## Ideas for later

- Let the user edit an entry instead of deleting and adding it again
- Show a simple breakdown of spending by category
- Add a button to download the entries as a CSV file
