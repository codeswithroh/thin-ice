package gg.thinice

import gg.thinice.forecast.ROSTER_A
import gg.thinice.forecast.ROSTER_B
import gg.thinice.forecast.Simulation
import gg.thinice.planner.Exposure
import gg.thinice.planner.PracticePlanner
import gg.thinice.planner.PressurePlanner
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class PlannerTest {
    private val matchup = matchup()
    private val exposure = Exposure(matchup, Simulation(matchup, 300, 1), 5)

    @Test
    fun practiceGoesToTheShallowestPlayerFirst() {
        assertEquals(2, PracticePlanner(exposure, ROSTER_A).plan(3).first().seat)
    }

    @Test
    fun everyBlockLowersTheRisk() {
        val plan = PracticePlanner(exposure, ROSTER_A).plan(4)
        assertEquals(4, plan.size)
        plan.forEach { assertTrue(it.after < it.before) }
    }

    @Test
    fun onlyThinChampionsAreRecommended() {
        PracticePlanner(exposure, ROSTER_A).plan(4).forEach { assertTrue(exposure.seat(it.seat).isThin[it.champion]) }
    }

    @Test
    fun removingComfortPicksRaisesTheOpponentsRisk() {
        PressurePlanner(exposure, ROSTER_B).squeezes(3).forEach { squeeze ->
            assertTrue(squeeze.gained > 0)
            assertEquals(squeeze.ladder.sorted(), squeeze.ladder)
        }
    }
}
