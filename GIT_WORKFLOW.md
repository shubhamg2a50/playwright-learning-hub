# Git Workflow for This Project

Use two branches:

- `main` for finalized, tested code
- `develop` for daily code changes, experiments, and in-progress fixes

## Recommended flow

1. Create a feature or daily change on `develop`.
2. Run and verify the test locally.
3. Merge or cherry-pick the tested changes into `main` when they are stable.
4. Keep `main` clean so it always reflects the final working version.

## Suggested commands

```bash
git init -b main
git checkout -b develop
git add .
git commit -m "Initial project setup"
```

When a change is ready:

```bash
git checkout main
git merge develop
```

If you want a GitHub remote later, create an empty repository on GitHub and then run:

```bash
git remote add origin <your-github-repo-url>
git push -u origin main
git push -u origin develop
```
