<div align="center">

<a href="https://thin-ice-seven.vercel.app"><img src="docs/images/banner.jpg" alt="Thin Ice: a lone player standing on cracking ice under the words Game five is played on thin ice" width="100%"></a>

<h1>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/logo-on-dark.svg">
  <img src="docs/brand/logo-on-light.svg" alt="Thin Ice" height="64">
</picture>
</h1>

<p><strong>A scrim planner for games 3 to 5 of a Fearless League of Legends series.</strong><br>
See who runs out of champions, when it happens, and what to practise before it does.</p>

[![Live demo](https://img.shields.io/badge/live_demo-open-0b3aa8?style=flat-square)](https://thin-ice-seven.vercel.app)
[![Checks](https://github.com/codeswithroh/thin-ice/actions/workflows/checks.yml/badge.svg)](https://github.com/codeswithroh/thin-ice/actions/workflows/checks.yml)
[![Kotlin 2.5](https://img.shields.io/badge/Kotlin_Multiplatform-2.5-07256f?style=flat-square&logo=kotlin&logoColor=white)](engine)
[![Qodana](https://github.com/codeswithroh/thin-ice/actions/workflows/qodana.yml/badge.svg)](https://github.com/codeswithroh/thin-ice/actions/workflows/qodana.yml)
[![Built with IntelliJ IDEA](https://img.shields.io/badge/built_with-IntelliJ_IDEA-041545?style=flat-square&logo=intellijidea&logoColor=white)](AI_SHOWCASE.md)
[![MIT licence](https://img.shields.io/badge/licence-MIT-f0481c?style=flat-square)](LICENSE)

[Watch the 90-second demo](https://youtu.be/4iX8Tvfo9YE) · [Break the ice in 30 seconds](https://thin-ice-seven.vercel.app/break) · [Open the planner](https://thin-ice-seven.vercel.app/plan) · [How it works](docs/METHODOLOGY.md) · [How it was built](AI_SHOWCASE.md) · [Read the story](https://dev.to/codeswithroh/intellij-found-0-problems-in-my-ai-agents-code-three-minutes-later-it-found-93-19g8)

</div>

## Contents

- [The problem](#the-problem)
- [Try it in 30 seconds](#try-it-in-30-seconds)
- [What you can do with it](#what-you-can-do-with-it)
- [Does it work?](#does-it-work)
- [How it fits together](#how-it-fits-together)
- [Run it yourself](#run-it-yourself)
- [Project layout](#project-layout)
- [Limits](#limits)
- [Credits and licence](#credits-and-licence)

## The problem

In Fearless Draft, a champion picked once is gone for the rest of the series. By game 5, forty champions are off the table and players are pushed onto picks they have barely touched on stage.

We call that a **thin pick**: a champion the player has used in fewer than five pro games since January 2025.

| | Game 1 | Game 2 | Game 3 | Game 4 | Game 5 |
|---|---|---|---|---|---|
| Teams with two or more thin picks | 33% | 39% | 49% | 59% | 76% |

In games 3 to 5, each extra thin pick a team drafted went with **3.4 fewer points of win chance** (95% interval 0.7 to 6.0, 633 games), after allowing for team strength and the series score. In games 1 and 2 there was no measurable effect. This is an association in past results, not proof of cause. The cost stays below zero whether "thin" means fewer than one game or fewer than ten, and the [Kotlin Notebook](notebooks/study.ipynb) lets you check that yourself.

A team has a handful of scrim blocks before a series. Thin Ice helps decide who should spend them on what.

## Try it in 30 seconds

<img src="docs/images/challenge.gif" alt="Banning a Cloud9 player's champions until the ice breaks, then adding ten scrims and watching the risk fall" width="100%">

[Pick a Cloud9 player and ban two champions a game](https://thin-ice-seven.vercel.app/break) until they are pushed onto something they have barely played. Then give them ten scrims, replay the same bans 200 times and see how often they still fall through. No sign-up, no set-up.

## What you can do with it

<img src="docs/images/planner.gif" alt="Stepping from game 1 to game 5 while the ice under each player gets thinner, then opening one player's champion pool" width="100%">

**Season.** Every announced 2027 lineup is loaded, and matches on the calendar have a forecast before they are played. When you open the app it asks Leaguepedia for new games and dates, adds them, and counts its own forecasts against what was drafted.

<img src="docs/images/season.jpg" alt="Upcoming 2027 matches, each with rising bars of expected thin picks for both teams" width="100%">

**Your own team.** Not a pro? Add any five players with the champions they know and the games they have on each, by hand or from a CSV. Every screen then works for them, against a pro team or against another five you added. The team travels inside the link, so sending the plan needs no account.

<img src="docs/images/own-team.jpg" alt="The team editor with five players, each with a row of champions and game counts, thin ones in orange" width="100%">

**Send it to the team.** The Scrims screen turns the week's drafts into one picture you can paste into the team chat, or into plain text.

<img src="docs/images/plan-card.png" alt="A picture of four scrim drafts, five champions each, the ones to practise in orange" width="100%">

**Ice.** Step through the series and watch the ice thin under each player. Click a player to see their pool, log scrims, rule a champion out or swap in a substitute.

<img src="docs/images/live.jpg" alt="Before game 4 of Cloud9 against FURIA: one player has no settled champions left, with ban lists for both sides below" width="100%">

**Live.** Between games, enter what was drafted and who won. Thin Ice forecasts the games that are left, prices every champion by what spending it now costs you later, and lists the bans that hurt each side most.

<table>
<tr>
<td width="50%"><img src="docs/images/scrims.jpg" alt="A staircase of falling risk above six ranked practice cards"></td>
<td width="50%"><img src="docs/images/them.jpg" alt="The opposing five on the ice with two of the top laner's champions struck out"></td>
</tr>
<tr>
<td><strong>Scrims.</strong> Say how many champions there is time to practise. The plan ranks them by how much late-series risk each one removes, then builds drafts for all five players so nobody sits out a block. Click any of them to see why: which settled champions run out by then, what the forecast is built from, and how much risk the scrims remove in each game. Bring in your own scrim sheet as a CSV.</td>
<td><strong>Them.</strong> Take champions away from an opponent and see how much thinner their late games get.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/images/why.jpg" alt="The reasons behind one suggestion: which champions are still open in each game, what the forecast is built from, and the risk removed by practice"></td>
</tr>
<tr>
<td colspan="2"><strong>Why.</strong> Every suggestion shows its reasons, so a coach can disagree with it.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/images/record.jpg" alt="A past Cloud9 series with every draft shown against the plan made before it"></td>
</tr>
<tr>
<td colspan="2"><strong>Record.</strong> Replay any past series. The plan is rebuilt using only games played before it, then set beside what was drafted.</td>
</tr>
</table>

Every plan lives in its link, so a coach can send the exact view to a player.

## Does it work?

The forecast was tested on 240 series played since March 2026, replayed in order so it never saw the future.

| Test | Thin Ice | Comparison |
|---|---|---|
| Error on 3,509 late picks (Brier score, lower is better) | **0.182** | 0.221 using the average for that game number |
| Late thin picks found by a list of 5 champions per player | **57.1%** | 53.4% by listing the most popular unpractised champions |
| Late thin picks found by a team plan of 8 champions | **27.9%** | 25.2% by the same popularity rule |

The strong result is the first row: forecasts and results stay close across the range, though thin picks happened about 3 points more often than forecast. The practice list beats "learn what is popular" by a modest margin, and we would rather say so. The settings were fitted on series before March 2026 and tested on the ones after. The full method is in [METHODOLOGY.md](docs/METHODOLOGY.md).

**One real series.** Before Cloud9 met FURIA at Worlds on October 16, 2026, the plan's first suggestion was Tactical on Ziggs, a champion they had played four times. They drafted it in game 4. By then every champion they had settled on was gone. [See the replay](https://thin-ice-seven.vercel.app/plan?team=51&against=53&view=record&series=2432).

## How it fits together

```mermaid
flowchart LR
  L[Leaguepedia match records] -->|ingest, JVM| A[(archive.txt<br>5,977 games)]
  A -->|study, JVM| S[study.json]
  subgraph K [One Kotlin engine]
    F[Forecast] --> P[Practice planner]
    F --> Q[Pressure planner]
    F --> N[Next game planner]
    P --> D[Scrim scheduler]
  end
  A --> K
  R[2027 lineups and<br>second-division records] --> K
  X[New games and dates<br>from Leaguepedia] -->|when you open the app| K
  K -->|compiled to JavaScript| W[Web Worker]
  W --> U[React planner]
  S --> U
```

The model is written once in Kotlin Multiplatform. On the JVM it replays every series to measure itself. Compiled to JavaScript, the same code plans your series in the browser. There is no server of ours, so nothing a coach types leaves their machine. The only request the app makes for data is to Leaguepedia, for new results and dates.

## Run it yourself

You need Node 22 or newer. The compiled engine is in the repository, so the web app runs without a JDK.

```bash
git clone https://github.com/codeswithroh/thin-ice.git
cd thin-ice/web
npm install
npm run dev
```

To work on the engine, open the root folder in IntelliJ IDEA. Five run configurations for the tests, study and web build are already in the Run menu. From a terminal you need JDK 21:

```bash
./gradlew :engine:allTests
./gradlew :engine:study
./gradlew :engine:syncWeb
```

| Command | What it does |
|---|---|
| `./gradlew :engine:allTests` | Runs the engine tests on the JVM and Node |
| `./gradlew :engine:study` | Replays all 2,480 series and rewrites `data/study.json` (about 15 seconds) |
| `./gradlew :engine:caseStudy` | Rebuilds the landing page example |
| `./gradlew :engine:syncWeb` | Compiles the engine and its TypeScript types into the web app |
| `./gradlew :engine:koverLog` | Prints the engine's test coverage, measured by Kover |
| `IDEA_HOME=... scripts/inspect.sh` | Runs IntelliJ IDEA's inspections and format check from the command line |
| [`notebooks/study.ipynb`](notebooks/study.ipynb) | Reruns the main result in a Kotlin Notebook, after `./gradlew :engine:jvmJar` |
| `npm test` in `web` | Checks that the JavaScript engine repeats the JVM result |

## Project layout

```text
engine/src/commonMain   forecast, planners and views shared by every target
engine/src/jvmMain      data ingest, the study and the case study
engine/src/jsMain       the small API the web app calls
data/                   packed match archive and generated results
notebooks/              the study as a Kotlin Notebook
web/src/ice             the WebGL ice
web/src/landing         landing page
web/src/challenge       the 30-second challenge
web/src/planner         the six planner views
docs/                   method, IntelliJ reports and images
```

## Limits

- It knows pro games, not scrims or solo queue. A player may be better prepared than their record shows, which is why you can log scrims.
- It judges experience, not matchups or team compositions.
- New players and freshly changed champions have little history, so their forecasts are rougher. Players coming up from second divisions start with their record there.
- A few teams had not confirmed a 2027 lineup by December 24, 2026. They keep their last known five, marked with a warning.
- "Five games" is a cut-off we chose. The measured drop is largest at zero to two games.

## Credits and licence

Built by [Rohit Purkait](https://github.com/codeswithroh) for the Sky's the Limit hackathon.

Code is under the [MIT licence](LICENSE). Match data comes from [Leaguepedia](https://lol.fandom.com) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), and `data/archive.txt` is shared under the same terms. Champion portraits come from Riot's Data Dragon.

Thin Ice isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
