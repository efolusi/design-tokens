# Releasing

The maintainers' steps for a release of design-tokens. How a consumer reads the tokens is in [consumers.md](consumers.md).

## Steps

Web and native tokens stay identical only if both consumers move together:

1. Set `version` in `package.json`, the top `CHANGELOG.md` heading (`vX.Y.Z - YYYY-MM-DD`) and the tag in the README's [Install](../README.md#install) section to the same version (`npm test` checks all three). The date is the day of the tag in Western Indonesia Time (UTC+7).
   The CHANGELOG section ends with two items: **What a consumer does** (the re-vendor step for Meridian, Glamor and the email file, and what each draws differently) and **Rollback** (the tag a consumer stays on, and whether that tag changes). `node scripts/release.mjs --notes` prints that section as the release notes, so the CHANGELOG and the release page say the same.
   A token that was renamed or removed since the previous release is named there: its old and new name on one line, or its old name and the word "removed".
   On a pull request that changes the version, `checks` runs `node scripts/release.mjs --pull-request HEAD^1`: the version, the heading, the Install section, the two items and the renamed tokens.
2. Merge to main once `checks` is green.
3. Release candidate: push the annotated tag `vX.Y.Z-rc.N` on the merge commit; CI runs both consumer checks (see [Release candidate](#release-candidate)). Fix on main and repeat while either check fails.
4. Run `node scripts/release.mjs` on main: it checks the release text again, the branch, the tree, the release candidate, the tests and `build.mjs --check`, then prints the commands. It refuses the final tag unless an annotated tag `vX.Y.Z-rc.N` exists on the same commit, and names the command that makes one. It reads the tags of your checkout, so run `git fetch --tags` first; it does not read the result of the `rc-check` run, so look at that yourself. Tag the same merge commit `vX.Y.Z` with them and publish a release whose title is the tag, `vX.Y.Z`, and nothing else. Check it with `gh release list`.
5. Re-vendor it in Meridian (`node scripts/sync_tokens.mjs <tag>`) and in Glamor (set `TOKENS_VERSION` and `TOKENS_COMMIT`, run `scripts/vendor-tokens.sh`), to the same tag.
6. Neither Meridian nor Glamor releases while it pins a different design-tokens version than the other.

## Release candidate

Both consumer checks compare against a tag, not a branch, so the candidate is an annotated tag, `vX.Y.Z-rc.N`, on the merge commit, pushed and never published as a release (Glamor resolves the tag with `^{}`, which a lightweight tag fails). Run each check in a throwaway worktree of the consumer, so nothing of the consumer's main changes:

| Consumer | Take the candidate | Then run |
|---|---|---|
| Meridian | `node scripts/sync_tokens.mjs vX.Y.Z-rc.N` | `node scripts/sync_tokens.mjs --check`, then Meridian's own test run on the new CSS |
| Glamor | set `TOKENS_VERSION` to `vX.Y.Z-rc.N` and `TOKENS_COMMIT` to the merge commit, run `scripts/vendor-tokens.sh` | `scripts/vendor-tokens.sh --check`, then Glamor's own build and tests on the new Swift |

Pass when both checks and both consumer runs are green. A token rename or removal that the consumer still uses fails here, before the final tag, so the fix is a new commit on main and a new `-rc.N`. The final tag goes on the same commit the candidate passed on.

`node scripts/rc-check.mjs vX.Y.Z-rc.N --meridian <path> --glamor <path>` runs the table above for you. It takes the candidate tag from this checkout (it must be annotated: a lightweight tag is refused), copies each consumer checkout to a throwaway folder, lets the consumer take the candidate there, runs its own `--check`, and prints one line per consumer:

```
Meridian  PASS  sync_tokens.mjs --check on v0.11.0-rc.1 (pinned v0.10.0)
Glamor    FAIL  taking v0.11.0-rc.1: fatal: path 'tokens/native/GlamorTokens.swift' does not exist in '...'
```

Exit 0 when both pass, 1 when one fails, 2 when it refuses (a missing checkout path, a checkout without its script, a tag that is missing or lightweight; the reason is on stderr). It needs no network: the consumers' `git ls-remote`, `git clone` and `curl` calls are pointed at this checkout, and the consumer checkouts are never changed. Glamor's script is bash, so it runs on macOS and Linux. It does not run the consumers' own builds and tests: those stay the second half of the pass rule above.

CI runs it. [`.github/workflows/rc-check.yml`](../.github/workflows/rc-check.yml) starts on every pushed tag that matches `v*-rc.*` (or by hand from the Actions tab with the tag as input). It checks out this repo with all tags, checks out `efolusi/meridian` and `efolusi/glamor` (both public, so the default read token is enough and the workflow uses no secret), and runs `node scripts/rc-check.mjs "$tag" --meridian meridian --glamor glamor` on `ubuntu-latest`. It has `contents: read`, keeps no credentials and pushes nothing. A red run is a failed candidate: fix on main and push a new `-rc.N`.

What CI does not cover (these are still checked by hand):

- Meridian's and Glamor's own test and build runs on the new CSS and Swift. Run them by hand in the throwaway worktree: they are the second half of the pass rule above.
- A tag that CI never saw. A lightweight tag is refused with exit 2, so the run goes red; check the tag with `git cat-file -t refs/tags/vX.Y.Z-rc.N` before pushing.
- A consumer that goes private: its checkout would then need a token that can read it, and that secret is a separate decision.
