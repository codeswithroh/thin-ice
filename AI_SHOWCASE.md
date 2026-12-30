# How Thin Ice was built

Thin Ice was directed by Rohit Purkait and written mostly by an AI agent, Claude Code. IntelliJ IDEA was first the reviewer, then the workbench. This page records what worked, what went wrong, and what the agent was not trusted with.

The same story as an article: [IntelliJ found 0 problems in my AI agent's code. Three minutes later it found 93.](https://dev.to/codeswithroh/intellij-found-0-problems-in-my-ai-agents-code-three-minutes-later-it-found-93-19g8)

## Who did what

| | Role |
|---|---|
| Rohit | Set the goal and the bar, picked the visual references, made the calls that are theirs to make |
| Claude Code | Research, Kotlin and TypeScript, the study, the design work |
| IntelliJ IDEA 2026.3 | Inspection and formatting of every Kotlin file, then the workbench for later engine changes: refactoring, call analysis, builds and tests |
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
| Fields "never used" | 67 | Kept, because TypeScript or JSON reads them and IntelliJ can't see that. At least five were dead, and we only found out later (section 5) |
| Gradle module dependency hints | 5 | Kept. Kotlin Multiplatform adds these links itself |

The formatter then found one file the agent had left untidy and fixed it.

After the changes we re-ran the tests and the whole study. `study.json` and `case.json` came out byte for byte the same, so the clean-up changed no result.

### The review that almost fooled us

The first run reported **no problems at all**. That was suspicious, and wrong: IntelliJ had opened the folder without its Gradle modules, so it had nothing to resolve. Later a second run read cached copies of old files.

We stopped trusting silence. We planted a file with an unused function, an unused parameter and a `var` that should be `val`, started IntelliJ from an empty cache, and accepted a clean report only after it caught all three. The script now always starts from an empty cache, plants [the same three mistakes](scripts/planted/Planted.kt) itself and fails if IntelliJ misses one. Run it on a copy without the Gradle build files and IntelliJ still reads all 41 files and reports nothing, but now the script stops.

**Lesson:** test the reviewer before you believe the review.

## 3. Then the agent moved into the IDE

IntelliJ IDEA has a built-in MCP server, so an agent can use the IDE's own understanding of the code instead of searching text. We opened the project in the IDE and gave the agent that connection.

![Thin Ice open in IntelliJ IDEA with 58 engine tests passing](docs/images/intellij.jpg)

The "worst bans against you" list on the Live screen was the first feature built this way:

1. **Call analysis** showed everything that depends on the ban ranking, up to the tests.
2. **Rename refactoring** gave a constant a name that says what it means. The IDE previewed the change before applying it.
3. **IDE patches** added the new list and removed three values that the engine computed and no screen used.
4. **Lint** over the engine found an unused expression, a chain that could be one call and a pair that should be destructured. All three are fixed.
5. **Shared run configurations** in [`.run`](.run) ran the tests and shipped the engine to the web app. Open the project in IntelliJ IDEA and the same five are in your Run menu.

One thing we did not automate: IntelliJ asks a person before a connected agent may run anything. The agent does not get to press Allow on its own request, and we left that check on. The agent's request was denied, and runs were started from the Run menu instead.

The Season screen and the challenge came later. IntelliJ's inspections went over that new Kotlin too and found a value `Study.kt` no longer used, three places to destructure, a test parameter that never changed and one file with untidy formatting. All are fixed, and the study's numbers did not move.

The team editor's Kotlin went through the same inspections and came back clean, apart from the "never used" notes on fields that only the JSON export reads.

**Lesson:** give the agent the IDE's knowledge, and keep the IDE's brakes.

## 4. A number you can argue with

A coach could fairly ask why "thin" means fewer than five games. The agent rebuilt the study as a [Kotlin Notebook](notebooks/study.ipynb) with JetBrains' Kotlin kernel, DataFrame and Lets-Plot. It loads the engine's own jar, so it can't drift from the app. It tries every cut-off from one to ten. The cost stayed below zero at all ten, and three intervals crossed zero, which the notebook says plainly. It also caught a rounding slip in our method page.

We ran it with the kernel from the command line, not inside the IDE.

## 5. The same checks for every push

An inspection that runs once goes stale. [JetBrains Qodana](.github/workflows/qodana.yml) now runs IntelliJ's inspections on GitHub for every push and fails the build on any new problem. [Kover](engine/build.gradle.kts) fails it if the engine tests cover less than 90% of lines. They cover 96% today, leaving out the study and data tools.

The first Qodana run failed. Most of it was one false alarm: Qodana can't see that the web app reads fields the Kotlin code never does. Before silencing those we checked each name against the web app, and three fields really were dead. They are gone. Going back to the first night's report, five of the 67 warnings we had kept were right: `debut`, `rating`, `thinAfter` and `lateChance` in two classes. No screen read them at the time. The rest is listed in [`qodana.yaml`](qodana.yaml), by path, so the check still covers all other code.

## 6. One model, two machines

The study that proves the idea and the planner a coach uses are the same Kotlin code. The JVM build replays 5,977 games in about 15 seconds. The JavaScript build runs in a Web Worker and re-plans a series in the browser with typed results. A test checks that the browser build gives the same first suggestion as the JVM for Cloud9 against FURIA.

Without Kotlin Multiplatform we would have had to write the model twice, or run a server and ask teams to send it their plans.

## 7. A bug that only showed up in new data

Loading the 2027 lineups showed that Leaguepedia writes some names with different capitals. Eleven players had been counted as two people each, so their experience was split. We merged them, re-ran the whole study and updated every published number. The main result kept its size: 3.4 points, now over 633 games instead of 632.

**Lesson:** keep the study one command away, so fixing a fact is cheaper than defending it.

## 8. Rules we gave the agent

- State the sample size and the range, not just the headline.
- Say "went with", never "caused".
- Publish the weak result too. The practice list beats a simple popularity rule by only a few points, and the README says so.
- No player is called bad. The app describes experience, not talent.
