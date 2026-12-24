package gg.thinice.forecast

import gg.thinice.model.Lineup
import kotlin.math.ln

class Pairings(private val championCount: Int) {
    private val together = IntArray(championCount * championCount)
    private val drafts = IntArray(championCount)
    private var lineups = 0

    fun record(lineup: Lineup) {
        lineups++
        lineup.picks.forEach { first ->
            drafts[first]++
            lineup.picks.filter { it != first }.forEach { together[first * championCount + it]++ }
        }
    }

    fun gamesTogether(first: Int, second: Int): Int = together[first * championCount + second]

    fun fit(first: Int, second: Int): Double {
        val expected = drafts[first].toDouble() * drafts[second] / maxOf(1, lineups)
        return ln((gamesTogether(first, second) + PRIOR_GAMES) / (expected + PRIOR_GAMES))
    }

    private companion object {
        const val PRIOR_GAMES = 5.0
    }
}
