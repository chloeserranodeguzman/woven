# Woven

A yoga class turned into cloth, in plain JavaScript and Canvas with no libraries and no build step. This repository is public. The version people see at https://www.chloedegucci.com/#woven is `loom.js` in the portfolio repository, so a change here does not reach the website.

The README says how it works and what each file does.

## Run it

`npx http-server`, then open the address it prints. Opening `index.html` from the folder won't work. `npm test` checks the flow and the cloth, with a coverage floor, and does what a visitor does in Chrome at laptop and phone size. Run `npm ci` once to get its tools. The page needs none of them. After a change, look at the page wide, at phone width and with reduced motion on.

## Never

- Make the cloth depend on anything but the date and the crossfader. Everyone has to see the same flow on the same day.
- Put anything private in this repository.

## How code is written here

1. **Work out, then draw.** The poses and joints are in `flow.js` and the patterns in `cloth.js`. `app.js` handles the page and holds none of those rules.
2. **Each value lives in one place.** Search before adding a number or colour that may already exist.
3. **A calculation that could go wrong unseen gets a test**, such as the flow for a date. Looks are checked by eye.

## Before a push

`sh .githooks/check` runs everything that has to pass. Every script can be read, and the tests in `tests/` pass. It also runs by itself before each push once this has been done in a copy of the project:

```bash
git config core.hooksPath .githooks
```

The hook tests what is committed, in a clean copy when the folder has other changes. A version that passed is not tested again, and only one check runs at a time on this computer. To test before the push, commit and run `sh .githooks/run-check`: the push then goes straight through.

After the push, the pull request shows "Mac check" on GitHub. A commit made on GitHub, such as with "Update branch", has none until you run `git fetch` and `sh .githooks/tell-github <commit>`.

`run-check`, `tell-github` and `pre-push` in `.githooks` are the same in every project. Don't change them only here.

If it fails, fix the cause. Don't push with `--no-verify`, and don't loosen a test to make it pass.
