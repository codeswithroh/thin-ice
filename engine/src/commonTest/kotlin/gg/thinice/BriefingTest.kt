package gg.thinice

import gg.thinice.view.BriefRequest
import gg.thinice.view.Briefing
import gg.thinice.view.CheckIn
import gg.thinice.view.directoryOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertTrue

class BriefingTest {
    private val archive = archive()
    private val briefing = Briefing(archive)

    private fun request(before: Int = -1, checkIns: Array<CheckIn> = emptyArray(), live: Boolean = false) = BriefRequest(
        teams = arrayOf(0, 1),
        players = arrayOf(arrayOf(0, 1, 2, 3, 4), arrayOf(5, 6, 7, 8, 9)),
        bestOf = 5,
        beforeSeries = before,
        blocks = 4,
        checkIns = checkIns,
        live = live,
    )

    @Test
    fun replayOnlyKnowsWhatHappenedBefore() {
        val brief = briefing.brief(request(before = 3))
        assertEquals(15, brief.sides[0].seats[0].games)
        assertEquals(5, brief.played.size)
        assertEquals(60, briefing.brief(request()).sides[0].seats[0].games)
    }

    @Test
    fun scrimGamesLowerTheRisk() {
        val early = request(before = 2)
        val practised = request(before = 2, checkIns = arrayOf(CheckIn(2, 2, 5, false), CheckIn(2, 12, 5, false)))
        assertTrue(briefing.brief(practised).sides[0].seats[2].lateThin < briefing.brief(early).sides[0].seats[2].lateThin)
    }

    @Test
    fun avoidedChampionsLeaveTheForecast() {
        val brief = briefing.brief(request(checkIns = arrayOf(CheckIn(2, 2, 0, true))))
        assertTrue(brief.sides[0].seats[2].champions.first { it.champion == 2 }.byGame.all { it == 0.0 })
    }

    @Test
    fun threatsAimAtTheTeamBeingPlannedFor() {
        val brief = briefing.brief(request(live = true))
        val next = assertNotNull(brief.next)
        listOf(next.threats to brief.sides[0], next.bans to brief.sides[1]).forEach { [bans, side] ->
            assertTrue(bans.isNotEmpty())
            bans.forEach { assertEquals(side.seats[it.role].player, it.player) }
        }
    }

    @Test
    fun everySuggestionShowsItsReasons() {
        val plan = briefing.brief(request(before = 3)).plan
        assertTrue(plan.isNotEmpty())
        plan.forEach { step ->
            val sources = with(step.sources) { listOf(worldwide, region, recent, habit) }
            assertEquals(1.0, sources.sum(), 1e-9)
            assertTrue(step.thinAfter[4] < step.thinBefore[4])
        }
    }

    @Test
    fun championsAreOpenAtLeastAsOftenAsTheyArePicked() {
        briefing.brief(request()).sides.flatMap { it.seats.toList() }.flatMap { it.champions.toList() }.forEach { champion ->
            champion.open.zip(champion.byGame).forEach { [open, picked] -> assertTrue(open <= 1.0 + 1e-9 && picked <= open + 1e-9) }
        }
    }

    @Test
    fun directoryShortensNames() {
        val directory = directoryOf(archive)
        assertTrue(directory.players.any { it.name == "Player 0" })
        assertEquals(60, directory.games)
    }
}
