# Contributing

Thanks for your interest in improving Team Earth. Small, focused bug fixes and
usability improvements are welcome.

## Before opening a pull request

1. Open an issue first for large changes so the approach can be discussed.
2. Keep changes focused and avoid adding dependencies without a clear need.
3. Run `npm test` and `node --check app.js`.
4. Test the app in a modern browser: add and edit an action, reload the page,
   search and filter the list, mark an action complete, reopen it, and verify
   backup export and restore.
5. Open a pull request with a concise summary and the checks you performed.

The app is local-first. Contributions should not describe it as a hosted or
multi-user service unless that functionality is implemented.
