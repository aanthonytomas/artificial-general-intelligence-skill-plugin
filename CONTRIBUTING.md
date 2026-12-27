# Contributing

1. Open an issue that describes the problem, with an example task if you can.
2. Keep skills short. Every line costs the user part of their plan each time the skill runs.
3. Run the free check, which uses no AI model:

   ```
   node tests/check.mjs
   ```

4. If you change what a skill tells the AI to do, run the [test cases](plugins/provewise/evals/README.md) before and after, and include both results.
5. If you change the skill's `description`, change it in the control plugin too. The free check confirms that they match.
6. Change the version in both `plugin.json` files, and add a line to [CHANGELOG.md](CHANGELOG.md).

Never add secrets, personal data or company material, including in test files.
