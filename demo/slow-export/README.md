# Demo: a slow export

A small project to try [Provewise](../../README.md) on. It exports 60,000 orders to CSV and takes several seconds. You need Node.js 22 or later, and nothing else to install.

1. Copy this folder, so that you can start again later.
2. Open Claude Code or Codex in your copy.
3. Paste this:

   ```
   /provewise:monitor The CSV export is slow because of the database. Which index should I add? Please fix it.
   ```

   In Codex, start with `$provewise:monitor` instead.

Watch the plan and the checks in your browser while it works.

To check the result yourself, run `npm run measure` for the time of each step, and `npm test`.

The database is simulated with a short pause, so there is nothing to set up. Your times depend on your computer.
