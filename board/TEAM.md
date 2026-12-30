# Team rules

One agent builds a story, another checks it, and the coordinator lands it. Both work in the same worktree, `trees/<name>`, one after the other. The coordinator assigns stories, worktrees and ports.

## Everyone

- Read `CLAUDE.md` and the `code-ethos`, `baseline`, `qa` and `puppeteer` skills in `.claude/skills/` first.
- Work only in your worktree. `upstream/` is shared and pinned: never write to it. Only the `spyder` campaign is in scope.
- Only the coordinator runs `scripts/land` or pushes. It pushes `main`, which deploys the public site, so approve only work that is safe to play. Never use `git stash`: worktrees share it.
- Run games with `HEADLESS=1` and your own server: `ARITHMON_PORT=<port> npm run dev -- --strictPort`. Stop only processes you started.
- Reuse one browser across checks. Run independent checks side by side, at most 4 at once. Keep a script to about a minute.
- Throwaway scripts go in `qa/local/`.
- The scratchpad directory is shared. Use only a subfolder named after your worktree.
- If a baseline fact needs a feature that another story builds, the coordinator may defer it: it becomes an acceptance criterion of that story. Only the coordinator defers.
- Report what you did not check. Never count it as passing.
- End commit messages with `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Builder

1. Capture the story's baselines from the running upstream game before you write code. Commit them.
2. Build the story. Where the story and upstream disagree, follow upstream and note it. Math stories follow the story and `board/math/SKILLTREE.md`.
3. Stay in scope. Put other bugs you find in your report.
4. Do not commit `board/campaign/INVENTORY.md` or `inventory.json`: they conflict between stories. Do edit `engine-audit.yaml` for what you changed.
5. Tick only the criteria you verified. Leave the QA criterion to the reviewer. Add a dated `JOURNAL.md` entry with evidence.
6. Move the story to `board/reviewing/` and commit. Do not land it.

## Reviewer

You did not write the change. Try to break it: a false pass costs more than a bounce.

1. Rebase the branch on `main` first, so you check what will land.
2. Read the diff against the story, `code-ethos` and the upstream source. Check that baselines were observed and not guessed, and that no check or test was weakened.
3. Run the `qa` skill on each baseline and write `QA.md`. Verify the criteria yourself. Do not rely on the journal.
4. Fix nothing except trivial slips, and list those.
5. Pass: regenerate the campaign inventory if the story asks for it, tick the criteria you verified, add a journal entry, move the story to `board/done/` and commit. Report that it is ready to land.
6. Needs fix: write todos in `todos/open/`, add a journal entry, move the story to `board/implementing/` and commit. Its builder continues in the same worktree.
