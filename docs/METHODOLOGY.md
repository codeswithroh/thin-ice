# Method

How Thin Ice turns match records into a practice plan, how we tested it, and where it can be wrong. The study numbers here are written by `./gradlew :engine:study` into [`data/study.json`](../data/study.json).

## The data

5,977 professional games in 2,480 series from January 2025 on, taken from Leaguepedia. For each game we keep the two teams, their five players, picks, bans and the winner. There is no scrim, solo queue or in-game data.

A **thin pick** is a champion the player has used in fewer than five of those games so far.

Leaguepedia sometimes spells a player's name with different capitals. The ingest treats those as one person, so nobody's record is split in two.

## The 2027 season

The study stops at the end of 2026. The app keeps going, with three additions.

- **Lineups.** [`data/season.json`](../data/season.json) holds the 2027 starting fives announced by December 24, 2026, and the match calendar published by then. A team without a confirmed five keeps its last one and is marked.
- **Second-division records.** Players who come up from a second division would look as if they had never played anything. For 29 of them, [`data/second-division.txt`](../data/second-division.txt) adds their champion record there. These games count as the player's experience. They are not used in the study.
- **New results.** When the app opens it asks Leaguepedia for games and dates since the data was packed, at most once an hour, and adds them to the record in the browser. The model's weights stay as they were. Only the evidence grows.

The Season screen then compares each forecast with the drafts that followed, always using only games before that series. It counts players with at least 40 recorded games, the same rule as the study.

## Is a thin pick a real problem?

We replayed every series in order and counted each player's experience as it stood before the series. Series were used only when all ten players had at least 40 recorded games, so that "no record" doesn't get mistaken for "no experience".

A logistic regression then predicts the winner from three things: the gap in team rating, the series score, and the difference in thin picks between the teams. Errors are grouped by series, because games in one series aren't independent.

| Games | Sample | Win chance per extra thin pick | 95% interval |
|---|---|---|---|
| 1 and 2 | 1,393 | −0.3 points | −2.1 to +1.6 |
| 3 to 5 | 633 | **−3.4 points** | −6.0 to −0.7 |

The late effect is clear, and the early one isn't there. A sensible reading is that early thin picks are often chosen, while late ones are often forced. We can't prove that from drafts alone, so the app always says "went with", never "caused".

Five games was our own cut-off, so we tried every cut-off from one to ten. The late cost stays below zero at all ten. Its interval clears zero at seven and crosses it at one, four and ten.

<img src="images/cutoffs.png" alt="Late-game cost of a thin pick at ten different cut-offs, all below zero, three with intervals that cross it" width="720">

The [Kotlin Notebook](../notebooks/study.ipynb) reruns this with the engine's own code, and you can put your own filter in the last cell.

## The forecast

For each player in a role:

1. **Champion pool.** Four signals are added together, and each fades with age:

   | Signal | Weight | Loses half its weight in |
   |---|---|---|
   | What the role is playing everywhere | 26 | 10 days |
   | What the role is playing in the player's own region | 6 | 30 days |
   | Each recent game of theirs on the champion | 1 | 14 days |
   | Each older game of theirs on the champion | 0.04 | 180 days |

   A champion the player has never used in a pro game then keeps 48% of its weight, and one with 1 to 4 games keeps 64%. Players return to what they know, even when the meta says otherwise.
2. **Bans.** Half the team's own ban habits, half the overall ban trend.
3. **Series.** 400 simulated series of up to five Fearless games. Each run drafts bans and picks, removes every used champion, and moves on.
4. **Reaching game 5.** Team ratings (Elo, step 24) give the chance that each game is played at all.

A player's thin chance in game 5 is the share of simulations in which their pick there has fewer than five games behind it.

Every comparison uses the same random draws, so two plans differ because of the practice and not because of luck.

## The practice plan

A block is five scrim games on one champion. It adds five games of experience and makes that champion more likely to be drafted, in proportion to how popular it is in the role.

The planner tries each player's ten likeliest thin champions, re-runs the forecast, and takes the block that lowers expected thin picks in games 3 to 5 the most. It then repeats from the new position. Late games are weighted by the chance they are played.

Champions the player already knows well, or is unlikely to need, go on the "leave alone" list.

### Why a champion is suggested

The planner shows three things for each suggestion, all read from the same model.

- **What's still open:** the share of simulated series in which a champion is neither used nor banned when the player's turn comes in that game.
- **Where the forecast comes from:** the four parts of the pool weight in the table above, as shares of that champion's total.
- **What scrims would change:** the player's chance of a thin pick with five more games on that champion. This counts a scrim as a game played, which is an assumption and not something the match data can test.

## The scrim schedule

A scrim needs five champions, not one. The schedule uses as few scrims as the busiest player needs, spreads everyone's practice champions across them, and fills the gaps with champions a player already knows.

To choose who goes with whom, it counts how often two champions were drafted by the same team since January 2025 and compares that with what their popularity alone would give. It then swaps champions between scrims until no swap makes the drafts more like real ones. This is a guide to what fits, not a claim that a draft is strong.

## The pressure plan

For an opponent, the same machinery runs backwards. It removes up to three settled champions from game 3 on, each time choosing the one that raises their late thin chance the most.

## Between games

Once a game is played, its ten champions leave every pool, the score sets which games are still possible, and the rest of the series is simulated again.

- **What a pick costs later.** We force a champion into the next game, simulate the remaining ones without it, and compare that with a next game that uses up nothing from the player's pool. The difference is the price of using it now.
- **What to ban.** We remove each settled champion from an opponent for one game and see how much likelier a thin pick becomes in that game.

## Your own team

A team added by hand has no pro record, so the counts typed in become each player's experience, dated to the day the data ends. From there the forecast is the same one: their own champions, the current role meta, bans and the series rules. The team starts at an average rating.

The study tested pro players on pro games. It says nothing about ranked or scrim counts, so for an amateur team the plan is the same logic without the same proof.

## The challenge

The [challenge](https://thin-ice-seven.vercel.app/break) uses the same simulation for one player. The visitor's two bans apply to that player's team, the rest of the draft is simulated, and the player falls when their pick has fewer than five games behind it. The final figure is the share of 200 simulated series with the visitor's bans in which the player falls. The second figure repeats those series after five scrims on each of the planner's top two suggestions for that player. It counts a scrim as a game played, the same assumption as above.

## Did the forecast hold up?

We tested it on 240 series from March 2026 on that reached game 3, giving 3,509 late picks. Each forecast used only earlier games.

- **Brier score:** 0.182, against 0.221 for using the average rate for that game number.
- **Between games:** forecasting each late game from the drafts already played, instead of from before the series, brings the score down to 0.177.
- **Calibration:** forecasts and outcomes track each other closely, with outcomes about three points higher overall. The planner is slightly too optimistic.
- **Finding the pick:** five suggestions per player covered 57.1% of the late thin picks that happened. Listing the five most popular unpractised champions covered 53.4%.
- **Finding it on a budget:** eight blocks for a whole team covered 27.9%, against 25.2%.

So the forecast of *who is exposed and when* is solid. The choice of *which champion* is a modest improvement on common sense, and a coach should overrule it freely. That is why every plan can be edited.

## What we would not claim

- The pool's weights and fade rates were fitted only on series before March 2026. We had already seen how an earlier version scored on the later ones when we chose which signals to try, so the test isn't fully blind.
- That earlier version, with two signals, covered 55.0% and 25.2%. The gain came from recent form and the shorter memory for the meta, and the Brier score barely moved.
- Leaguepedia records can contain errors, and players change roles and names.
- Lineups in the test are the ones that started the series. Picks by substitutes are left out.
- Nobody has yet used a Thin Ice plan and then played the series. We don't know how much five scrims close the gap, only that players with five or more games on a champion did better than expected.
