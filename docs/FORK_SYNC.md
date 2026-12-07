# Syncing this fork

Run these commands from a clean checkout of the fork's `main` branch.

```sh
git pull --ff-only origin main
git config --local rerere.enabled true
git config --local rerere.autoupdate true
git fetch upstream main
git merge --no-ff upstream/main
node test-all.mjs --only providers
git push origin main
```

Git can reuse and stage a previous resolution when the same conflict recurs in this checkout. If Git pauses, use `git status` to see which paths still need attention, review the staged result, and finish with `git merge --continue`. Keep upstream changes to pagination, retries and rate limits when updating the fork's provider options. Run the provider suite before pushing.

The provider tests for the fork live in `tests/providers/fork-overrides.test.mjs`. The fork's source changes add an optional country suffix to Arbeitsagentur locations, exclude overlapping location facets from Workday's board-size estimate, and allow a Workday entry to set `max_detail_requests`. Keep personal settings in the user layer. Push the merge to `origin`, the fork's remote.
