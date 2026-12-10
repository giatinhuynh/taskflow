---
name: prove-it-works
description: "Prove a finished change works by running the real checks and saving their output as one page, proof/report.html. Use for /prove-it-works, or before saying a change is done."
disable-model-invocation: true
---

<!-- Adapted from pstack's principle-prove-it-works (MIT, Lauren Tan, cursor/plugins@cdc384e).
     pstack states the principle; this version adds the report and the picture. -->

# Prove it works

Check the real thing, not a stand-in. "It compiles", "the tests should pass" and your own summary of
what you did are not proof. Run each check, keep what it printed, and put it on one page that a
person can read and re-run line by line.

## What to prove

Find the change first: `git diff main...HEAD` plus uncommitted work. Then run these checks, in this
order, and keep the exact command and its full output for each.

1. **Failed first, then passed.** For each new test, show it failing without the change and passing
   with it. Stash or revert only the source change (keep the test), run the test, restore, run it
   again.
2. **Broke it on purpose, a test caught it.** Make one small wrong edit in the changed source, such
   as `<` to `<=`, a removed condition, or a wrong default. Run the tests and show which test turns
   red. Then undo the edit and show `git diff` is back to the change itself. If nothing turns red,
   say so plainly: that is a finding, not a failure of the report.
3. **It works in the app.** Start the app on a free port (`PORT=4311 npm run dev`), wait for
   `curl -s localhost:4311/health` to answer, call the changed endpoint with `curl -s -i`. If the
   change shows on the page, take a picture of it with a headless browser, for example
   `msedge --headless=new --hide-scrollbars --window-size=1280,900 --screenshot=<file> http://localhost:4311/`
   (or `chrome`/`google-chrome` with the same flags). Then stop the server you started (only that
   one).
4. **All checks pass.** `npm run check`.
5. **Could not check.** Every check you skipped or could not run, and why. Never leave this
   empty to look tidy; "none" must be true.

When a check fails, suspect how you observed it before you blame the code: wrong port, stale
server, wrong branch.

## The report

Write `proof/report.html`: one self-contained file, no external scripts or fonts; put the picture
in as a `data:` URL. Use the five check names above as its headings, in plain words a manager can
read. For each check:

- a heading with the check's name and a pass, fail or skipped mark;
- the exact command, ready to copy;
- the output, unedited, in a `<pre>` block (trim only very long output, and say where you trimmed).

Put a short summary at the top: what changed, how many checks passed, and the one thing a reviewer
should re-run by hand. `proof/` is not committed.

## Rules

- Never edit a test to make it pass while proving.
- Leave the working tree as you found it: no break left in, no server left running.
- Report what happened, not what should have happened.
