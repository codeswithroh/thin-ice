package gg.thinice

import gg.thinice.forecast.Simulation
import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertContentEquals
import kotlin.test.assertTrue

class SimulationTest {
    private val matchup = matchup()
    private val outlook = Simulation(matchup, 300, 1).outlook(2)

    @Test
    fun everyGameSharesSumToOne() {
        outlook.picks.forEach { assertTrue(abs(it.sum() - 1) < 1e-9) }
    }

    @Test
    fun shallowPoolsThinOutAsTheSeriesGoesOn() {
        assertTrue(outlook.thin[4] > outlook.thin[2])
        assertTrue(outlook.thin[2] > outlook.thin[0])
    }

    @Test
    fun sameSeedGivesTheSameForecast() {
        assertContentEquals(outlook.thin, Simulation(matchup, 300, 1).outlook(2).thin)
    }

    @Test
    fun longSeriesAreReachedLessOften() {
        val reach = matchup.reach(5)
        assertContentEquals(doubleArrayOf(1.0, 1.0, 1.0, 0.75, 0.375), reach)
        assertContentEquals(doubleArrayOf(1.0, 1.0, 0.5), matchup.reach(3))
    }
}
