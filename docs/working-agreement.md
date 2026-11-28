# Working agreement

How the user and Claude work together on this project.

## Roles

- **User:** makes the design decisions (table structure, field types, naming, pricing, and what is published). Builds the base in Airtable.
- **Claude:** drafts documents and checklists, reviews the user's design, suggests options with a recommendation, and keeps these docs up to date.

## Decisions

- Design decisions belong to the user. Claude offers a recommendation and explains the tradeoff, but does not decide alone.
- Record each decision in [decision-log.md](decision-log.md) with the date and the reason.

## Approvals

- **Ask before any commit, push, merge, or publish.** No exceptions, including GitHub, Fiverr, and Upwork.
- Edits to files in this repo do not need approval, but they should be listed in the reply so the user can review them.

## Git conventions

- Work happens on `main`. Do not create extra branches unless the user asks for one.
- Commits are authored by the GitHub account `marcell6449`.
- Commit messages carry no co-author lines and no tool attribution.

## Status language

- Use **planned** until a feature exists in the base.
- Use **built** only after the user confirms it works in Airtable.
- Never claim a feature, screenshot, or result that does not exist yet.

## Quality checks

- Verify every value before it goes into a public text: prices, delivery times, table counts, and revision counts.
- Mark proposals as proposals until the user approves them.

## Session handoff

- At the start of a session, read [README.md](README.md), [project-overview.md](project-overview.md), and [decision-log.md](decision-log.md).
- At the end of a session, add what changed and what is next to the decision log.
