# How Thin Ice was built

Thin Ice was directed by Rohit Purkait and written mostly by an AI agent, Claude Code. IntelliJ IDEA was the second pair of eyes. This page records what worked, what went wrong, and what the agent was not trusted with.

## Who did what

| | Role |
|---|---|
| Rohit | Set the goal and the bar, picked the visual references, made the calls that are theirs to make |
| Claude Code | Research, Kotlin and TypeScript, the study, the design work |
| IntelliJ IDEA 2026.3 | Independent inspection and formatting of every Kotlin file the agent wrote |
| Kotlin 2.5 Multiplatform | One model, used by the study on the JVM and by the browser |

## 1. The first idea was thrown away

The first plan scored whole drafts against Fearless "debt". Before building it, the agent tested its premise on real games. It was weak, and a public project already had the feature and the name.

The same data showed something narrower and stronger: barely played picks did no measurable harm in games 1 and 2, and went with 3.4 fewer points of win chance in games 3 to 5. That finding became the product.

**Lesson:** ask the agent to try to kill the idea with data before it writes any interface.

## 2. IntelliJ reviewed the agent's code

An agent marking its own work is a weak check, so IntelliJ IDEA ran its default inspection profile over the engine from the command line. [`scripts/inspect.sh`](scripts/inspect.sh) is the exact command and both reports are in [`docs/intellij`](docs/intellij).

| Finding | Count | What we did |
|---|---|---|
| Position-based destructuring should use the Kotlin 2.5 bracket form | 13 | Changed |
| Collection chains that should be sequences | 2 | Changed |
| Name mismatch in a destructuring declaration | 2, on one line | Changed |
| Parameter that was always zero | 1 | Removed |
| Property nobody used | 1 | Removed |
| Destructuring and collection builder suggestions | 2 | Changed |
| Fields "never used" | 67 | Kept. They are read from TypeScript or written to JSON, which IntelliJ can't see |
| Gradle module dependency hints | 5 | Kept. Kotlin Multiplatform adds these links itself |

The formatter then found one file the agent had left untidy and fixed it.

After the changes we re-ran the tests and the whole study. `study.json` and `case.json` came out byte for byte the same, so the clean-up changed no result.

### The review that almost fooled us

The first run reported **no problems at all**. That was suspicious, and wrong: IntelliJ had opened the folder without its Gradle modules, so it had nothing to resolve. Later a second run read cached copies of old files.

We stopped trusting silence. We planted a file with an unused function, an unused parameter and a `var` that should be `val`, started IntelliJ from an empty cache, and accepted a clean report only after it caught all three. The script now always starts from an empty cache.

**Lesson:** test the reviewer before you believe the review.

## 3. One model, two machines

The study that proves the idea and the planner a coach uses are the same Kotlin code. The JVM build replays 5,977 games in about 15 seconds. The JavaScript build runs in a Web Worker and re-plans a series in the browser with typed results. A test checks that the browser build gives the same first suggestion as the JVM for Cloud9 against FURIA.

Without Kotlin Multiplatform we would have had to write the model twice, or run a server and ask teams to send it their plans.

## 4. Rules we gave the agent

- State the sample size and the range, not just the headline.
- Say "went with", never "caused".
- Publish the weak result too. The practice list beats a simple popularity rule by only a few points, and the README says so.
- No player is called bad. The app describes experience, not talent.
