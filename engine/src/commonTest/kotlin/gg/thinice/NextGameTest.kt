package gg.thinice

import gg.thinice.forecast.ROSTER_B
import gg.thinice.forecast.Score
import gg.thinice.forecast.Simulation
import gg.thinice.planner.Exposure
import gg.thinice.planner.NextGamePlanner
import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class NextGameTest {
    private fun exposureAfter(wins: Int, losses: Int, spent: Set<Int> = emptySet()): Exposure {
        val matchup = matchup().after(Score(wins, losses), spent)
        return Exposure(matchup, Simulation(matchup, 300, 1), 5)
    }

    @Test
    fun usedChampionsNeverComeBack() {
        val spent = setOf(2, 7)
        val outlook = exposureAfter(1, 1, spent).outlook(2)
        spent.forEach { champion -> assertTrue(outlook.picks.all { it[champion] == 0.0 }) }
    }

    @Test
    fun losingComfortPicksRaisesTheRestOfTheSeries() {
        assertTrue(exposureAfter(1, 1, setOf(2, 7)).outlook(2).thin[2] > exposureAfter(1, 1).outlook(2).thin[2])
    }

    @Test
    fun scoreDecidesWhichGamesAreLeft() {
        assertEquals(listOf(0.0, 0.0, 1.0, 1.0), exposureAfter(1, 1).reach.toList().take(4))
        assertTrue(abs(exposureAfter(2, 0).reach[3] - 0.5) < 1e-9)
        assertFalse(exposureAfter(3, 0).isOpen)
    }

    @Test
    fun spendingAComfortPickCostsMoreThanSpendingAThinOne() {
        val exposure = exposureAfter(1, 1)
        val [thin, settled] = NextGamePlanner(exposure).spending(2).partition { exposure.seat(2).isThin[it.champion] }
        assertTrue(settled.maxOf { it.price } > thin.maxOf { it.price })
    }

    @Test
    fun nothingIsWorthSavingInTheLastGame() {
        assertTrue(NextGamePlanner(exposureAfter(2, 2)).spending(2).all { it.price == 0.0 })
    }

    @Test
    fun bansRaiseTheRiskInTheNextGame() {
        NextGamePlanner(exposureAfter(1, 1)).bans(ROSTER_B, 5).forEach { assertTrue(it.after > it.before) }
    }
}
