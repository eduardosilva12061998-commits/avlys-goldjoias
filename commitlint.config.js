/** Commits no padrão Conventional Commits: feat, fix, perf, refactor, test, docs, chore, ci, build, style. */
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "subject-case": [0],
    "body-max-line-length": [1, "always", 120],
  },
};
