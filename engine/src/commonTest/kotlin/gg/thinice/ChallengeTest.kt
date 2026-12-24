package gg.thinice

import gg.thinice.planner.Challenge
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

private const val SHALLOW_SEAT = 2
private const val DEEP_SEAT = 0

class ChallengeTest {
    private val shallow = Challenge(matchup(), SHALLOW_SEAT, 3)
    private val noBans = List(5) { emptySet<Int>() }

    @Test
    fun theSameBansReplayTheSameSeries() {
        val [first, second] = List(2) { shallow.play(noBans).map { it.picks } }
        assertEquals(first, second)
    }

    @Test
    fun stopsWhenThePlayerFalls() {
        val rounds = shallow.play(noBans)
        assertTrue(rounds.dropLast(1).none { it.fell })
        assertTrue(rounds.last().fell || rounds.size == 5)
    }

    @Test
    fun nobodyDraftsABannedOrSpentChampion() {
        val bans = listOf(setOf(2, 7), setOf(0, 1), setOf(5, 6))
        val rounds = Challenge(matchup(), DEEP_SEAT, 3).play(bans)
        rounds.forEachIndexed { game, round -> assertTrue(round.picks.none { it in bans[game] }) }
        val picks = rounds.flatMap { it.picks }
        assertEquals(picks.size, picks.toSet().size)
    }

    @Test
    fun banningASettledChampionThinsTheIce() {
        val standoff = shallow.standoff(emptyList(), emptySet())
        assertEquals(setOf(2, 7), standoff.targets.map { it.champion }.toSet())
        standoff.targets.forEach { assertTrue(it.riskIfBanned > standoff.risk) }
        assertTrue(shallow.standoff(emptyList(), setOf(2)).risk > standoff.risk)
    }

    @Test
    fun deeperPoolsFallLessOften() {
        assertTrue(Challenge(matchup(), DEEP_SEAT, 3).fallChance(noBans) < shallow.fallChance(noBans))
    }
}
