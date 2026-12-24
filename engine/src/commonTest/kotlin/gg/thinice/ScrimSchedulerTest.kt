package gg.thinice

import gg.thinice.forecast.Pairings
import gg.thinice.forecast.ROSTER_A
import gg.thinice.forecast.Simulation
import gg.thinice.model.Lineup
import gg.thinice.planner.Exposure
import gg.thinice.planner.PracticePlanner
import gg.thinice.planner.ScrimScheduler
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class ScrimSchedulerTest {
    private val matchup = matchup()
    private val seats = matchup.sides.first().seats
    private val plan = PracticePlanner(Exposure(matchup, Simulation(matchup, 300, 1), 5), ROSTER_A).plan(6)

    private fun pairings(vararg drafts: List<Int>) = Pairings(CHAMPIONS).also { pairings ->
        drafts.forEach { picks -> repeat(40) { pairings.record(Lineup(0, List(5) { it }, picks, emptyList())) } }
    }

    @Test
    fun everyPracticeBlockLandsInExactlyOneScrim() {
        val scrims = ScrimScheduler(seats, pairings()).schedule(plan)
        val scheduled = scrims.flatMap { scrim -> scrim.slots.mapIndexedNotNull { seat, slot -> (seat to slot.champion).takeIf { slot.practice } } }
        assertEquals(plan.map { it.seat to it.champion }.toSet(), scheduled.toSet())
        assertEquals(plan.size, scheduled.size)
    }

    @Test
    fun usesAsFewScrimsAsTheBusiestPlayerNeeds() {
        assertEquals(plan.groupBy { it.seat }.maxOf { it.value.size }, ScrimScheduler(seats, pairings()).schedule(plan).size)
    }

    @Test
    fun nobodySharesAChampion() {
        ScrimScheduler(seats, pairings()).schedule(plan).forEach { scrim -> assertEquals(5, scrim.slots.map { it.champion }.toSet().size) }
    }

    @Test
    fun prefersChampionsThatAreDraftedTogether() {
        val step = plan.first()
        val partner = seats.indices.first { seat -> plan.none { it.seat == seat } }
        val favourite = seats[partner].support.filterNot { seats[partner].isThin[it] }[3]
        val others = List(3) { CHAMPIONS - 1 - it }
        val scrims = ScrimScheduler(seats, pairings(listOf(step.champion, favourite) + others, List(5) { CHAMPIONS - 10 - it })).schedule(plan)
        assertTrue(scrims.any { scrim -> scrim.slots[step.seat].champion == step.champion && scrim.slots[partner].champion == favourite })
    }
}
