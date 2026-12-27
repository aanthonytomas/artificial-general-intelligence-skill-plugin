# Ways to verify

Choose the strongest check that is practical. Those nearer the top of each list are stronger.

## Code

1. Reproduce the problem, make the change, and confirm that the problem is gone.
2. Run the tests that cover the change, then the wider suite.
3. Run the program and look at its real output.
4. Run the type checker, linter or build.
5. If nothing can be run, trace one real input through the code and say that it was not run.

For speed problems, compare measurements taken before and after. After a rename, check
environment variables, configuration, documentation, saved data and names built from parts.

## Research and facts

1. Read the original source, not a summary of it.
2. Confirm important claims with a second source that does not copy the first.
3. Check the date, and whether something newer replaces it.
4. Look for evidence that would prove the claim wrong.

If sources disagree, report that instead of picking one silently.

## Numbers and data

1. Calculate it again in a different way.
2. Check that parts add up to the total, and that units and dates match.
3. Look at a few raw rows, including empty and unusual ones.
4. Ask whether the data can answer the question at all. Things that happened together did
   not necessarily cause each other.

## Writing

1. Compare each factual statement with its source.
2. Check it against what was asked: audience, length, format and required points.
3. Read it as the intended reader and note what they would still have to ask.

## Plans

1. Confirm that each step is possible with the people, tools and access available.
2. Find the assumption that would do the most damage if it were wrong, and test it first.
3. Give each step a result that someone else could check.
