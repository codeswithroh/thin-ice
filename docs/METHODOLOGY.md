# Method

How Thin Ice turns match records into a practice plan, how we tested it, and where it can be wrong. Every number here is written by `./gradlew :engine:study` into [`data/study.json`](../data/study.json).

## The data

5,977 professional games in 2,480 series from January 2025 on, taken from Leaguepedia. For each game we keep the two teams, their five players, picks, bans and the winner. There is no scrim, solo queue or in-game data.

A **thin pick** is a champion the player has used in fewer than five of those games so far.

## Is a thin pick a real problem?

We replayed every series in order and counted each player's experience as it stood before the series. Series were used only when all ten players had at least 40 recorded games, so that "no record" doesn't get mistaken for "no experience".

A logistic regression then predicts the winner from three things: the gap in team rating, the series score, and the difference in thin picks between the teams. Errors are grouped by series, because games in one series aren't independent.

| Games | Sample | Win chance per extra thin pick | 95% interval |
|---|---|---|---|
| 1 and 2 | 1,388 | −0.3 points | −2.2 to +1.5 |
| 3 to 5 | 632 | **−3.4 points** | −6.0 to −0.7 |

The late effect is clear, and the early one isn't there. A sensible reading is that early thin picks are often chosen, while late ones are often forced. We can't prove that from drafts alone, so the app always says "went with", never "caused".

## The forecast

For each player in a role:

1. **Champion pool.** Their own past picks, with a pick losing half its weight every 120 days, blended with what the role is playing now, with a 30 day half-life. The current meta counts for 15 games' worth of evidence.
2. **Bans.** Half the team's own ban habits, half the overall ban trend.
3. **Series.** 400 simulated series of up to five Fearless games. Each run drafts bans and picks, removes every used champion, and moves on.
4. **Reaching game 5.** Team ratings (Elo, step 24) give the chance that each game is played at all.

A player's thin chance in game 5 is the share of simulations in which their pick there has fewer than five games behind it.

Every comparison uses the same random draws, so two plans differ because of the practice and not because of luck.

## The practice plan

A block is five scrim games on one champion. It adds five games of experience and makes that champion more likely to be drafted, in proportion to how popular it is in the role.

The planner tries each player's ten likeliest thin champions, re-runs the forecast, and takes the block that lowers expected thin picks in games 3 to 5 the most. It then repeats from the new position. Late games are weighted by the chance they are played.

Champions the player already knows well, or is unlikely to need, go on the "leave alone" list.

## The pressure plan

For an opponent, the same machinery runs backwards. It removes up to three settled champions from game 3 on, each time choosing the one that raises their late thin chance the most.

## Did the forecast hold up?

We tested it on 240 series from March 2026 on that reached game 3, giving 3,509 late picks. Each forecast used only earlier games.

- **Brier score:** 0.182, against 0.221 for using the average rate for that game number.
- **Calibration:** forecasts and outcomes track each other closely, with outcomes about three points higher overall. The planner is slightly too optimistic.
- **Finding the pick:** five suggestions per player covered 55.0% of the late thin picks that happened. Listing the five most popular unpractised champions covered 51.5%.
- **Finding it on a budget:** eight blocks for a whole team covered 25.2%, against 23.9%.

So the forecast of *who is exposed and when* is solid. The choice of *which champion* is a small improvement on common sense, and a coach should overrule it freely. That is why every plan can be edited.

## What we would not claim

- The two half-lives were chosen partly by looking at 2026 results, so the test isn't fully blind.
- Leaguepedia records can contain errors, and players change roles and names.
- Lineups in the test are the ones that started the series. Picks by substitutes are left out.
- Nobody has yet used a Thin Ice plan and then played the series. We don't know how much five scrims close the gap, only that players with five or more games on a champion did better than expected.
