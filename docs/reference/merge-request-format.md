# QuizMe AI pull request format

## Inspect the changes

Confirm the intended base and head from the request or PR. For a local branch targeting `main`, run the following from the frontend repository.

```sh
git status -sb
git diff --stat origin/main...HEAD
git diff origin/main...HEAD
```

Replace both refs as needed. For a published PR, compare the actual PR head with its base. If refs are stale or missing, verify the comparison on GitHub or disclose the limitation. Read the patch before writing the title. Separate local edits and unpushed changes from the published diff. If the comparison is empty, say so.

## Draft the response

Provide two independently copyable blocks. Put only the title in the first block and the complete Markdown description in the second. Use the headings in [the GitHub template](../../.github/pull_request_template.md). Replace all comments with concrete details.

Use a short imperative title in the form `type: change`. Choose a prefix such as `feat`, `fix`, `refactor`, `docs` or `chore` based on the patch.

### Summary

Explain what changes for users or contributors and why. Mention the base and head if the comparison could be ambiguous.

### Changes

Group related changes by behavior or purpose. Mention configuration changes, migration steps and UI effects where relevant.

### Verification

List exact commands and observed outcomes for the revision under review. Include failures. For manual checks, record the platform, steps and observed behavior. If no checks ran, say so. Keep proposed steps separate from verified results.

### Checks not run and limitations

Name relevant checks that were skipped or blocked and why. Note known risks and follow-up work. An exported bundle alone does not verify behavior on a phone.
