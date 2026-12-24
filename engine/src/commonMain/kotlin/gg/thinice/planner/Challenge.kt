package gg.thinice.planner

import gg.thinice.forecast.MAX_GAMES
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Outlook
import gg.thinice.forecast.Route
import gg.thinice.forecast.Score
import gg.thinice.forecast.Seat
import gg.thinice.forecast.Simulation
import gg.thinice.model.MISSING

class Target(val champion: Int, val experience: Int, val chance: Double, val riskIfBanned: Double)

class Standoff(val risk: Double, val targets: List<Target>)

class Round(val risk: Double, val champion: Int, val experience: Int, val fell: Boolean, val picks: List<Int>)

class Challenge(private val opening: Matchup, private val index: Int, private val seed: Int) {
    private val seat: Seat = opening.seats[index]

    fun play(bans: List<Set<Int>>): List<Round> = buildList {
        for ([game, banned] in bans.withIndex()) {
            val matchup = before(game, spentIn(this)).barring(banned)
            val picks = draftOf(matchup, game, seed)
            val champion = picks[index]
            add(Round(outlookOf(matchup).thin[game], champion, seat.experience[champion], seat.isThin[champion], picks))
            if (seat.isThin[champion]) break
        }
    }

    fun standoff(rounds: List<Round>, banned: Set<Int>): Standoff {
        val game = rounds.size
        val matchup = before(game, spentIn(rounds)).barring(banned)
        val simulation = Simulation(matchup, OUTLOOK_RUNS, seed)
        val active = matchup.seats[index]
        val open = before(game, spentIn(rounds)).seats[index]
        val outlook = simulation.outlook(index, active)
        val chances = outlook.picks[game]
        val targets = open.support.filter { !open.isThin[it] }.map { champion ->
            val without = simulation.thinByGame(index, Route(active.without(champion)))[game]
            Target(champion, open.experience[champion], chances[champion], without)
        }
        return Standoff(outlook.thin[game], targets.sortedByDescending { open.pool[it.champion] })
    }

    fun fallChance(bans: List<Set<Int>>): Double = (0 until SERIES).count { fallsIn(it, bans) } / SERIES.toDouble()

    private fun fallsIn(run: Int, bans: List<Set<Int>>): Boolean {
        val spent = mutableSetOf<Int>()
        return (0 until MAX_GAMES).any { game ->
            val picks = draftOf(before(game, spent).barring(bans.getOrElse(game) { emptySet() }), game, run)
            spent += picks.filter { it != MISSING }
            seat.isThin[picks[index]]
        }
    }

    private fun draftOf(matchup: Matchup, game: Int, run: Int): List<Int> = Simulation(matchup, 1, run * MAX_GAMES + game).picksIn(game)

    private fun outlookOf(matchup: Matchup): Outlook = Simulation(matchup, OUTLOOK_RUNS, seed).outlook(index)

    private fun before(game: Int, spent: Set<Int>) = opening.after(Score((game + 1) / 2, game / 2), spent)

    private fun spentIn(rounds: List<Round>): Set<Int> = rounds.flatMap { it.picks }.toSet()

    private companion object {
        const val OUTLOOK_RUNS = 300
        const val SERIES = 200
    }
}
