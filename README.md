# Team Earth

Team Earth is a local-first tracker for conservation actions. Record the work,
where it will happen, its category and target date, and what the team
accomplished.

## Run it

Open `index.html` in a modern browser. No build step, account, server, or
runtime dependency is needed. Node.js 20+ is only required to run the tests.

## What it does

- Add and edit actions with a category, location, goal, and optional target date.
- Mark actions complete, record outcomes, or reopen them.
- Search action text and filter by status or category.
- Download and restore JSON backups. Restoring replaces the current list after
  confirmation.
- Save actions in the current browser using `localStorage`.

This is a local-first application, not a hosted collaboration service. Data
stays in the browser and is not shared or synchronized between people or
devices. Download backups regularly and avoid storing sensitive information.

## Checks

Run the dependency-free test suite with:

```sh
npm test
```

GitHub Actions runs the tests and JavaScript syntax check for pull requests.

## Contributing

Bug reports and focused improvements are welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md) for testing and pull request guidance.

## License

Distributed under the [MIT License](LICENSE).
