package gg.thinice

import gg.thinice.model.ChampionCount
import gg.thinice.model.GameRecord
import gg.thinice.model.Library
import gg.thinice.model.OwnPlayer
import gg.thinice.model.OwnTeam
import gg.thinice.model.ROLES
import gg.thinice.model.SeasonRecord
import gg.thinice.model.dayOf
import gg.thinice.model.readRecords
import gg.thinice.view.BriefRequest
import gg.thinice.view.Briefing
import gg.thinice.view.directoryOf
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

private const val NEW_SEASON = """
{
  "asOf": "2026-12-24",
  "rosters": { "South": ["Player 5 (Name 5)", "Player 1 (Name 1)", "Rookie", "Player 8 (Name 8)", "Player 9 (Name 9)"] },
  "renames": { "Northern Lights": "North" },
  "fixtures": [{ "Tournament": "Cup 2027", "DateTime UTC": "2027-01-15 16:00:00", "Team1": "Northern Lights", "Team2": "South", "BestOf": "3" }]
}
"""

private const val PLAYERS_WITH_HISTORY = 9

private fun feedRow(number: Int, day: Int = 15) = """
{
  "MatchId": "Cup_1", "Tournament": "Cup 2027", "DateTime UTC": "2027-01-$day 1$number:00:00", "N GameInMatch": "$number", "BestOf": "3",
  "Team1": "Northern Lights", "Team2": "South", "WinTeam": "South",
  "Team1Players": "Player 0 (Name 0),Player 1 (Name 1),Player 2 (Name 2),Player 3 (Name 3),Player 4 (Name 4)",
  "Team2Players": "Player 5 (Name 5),Player 6 (Name 6),rookie,Player 8 (Name 8),Player 9 (Name 9)",
  "Team1Picks": "Champion 1,Champion 2,Champion 3,Champion 4,K&#039;Sante", "Team2Picks": "Champion 6,Champion 7,Champion 8,Champion 9,Champion 10",
  "Team1Bans": "None,Champion 20", "Team2Bans": null
}
"""

class LibraryTest {
    private val library = Library(archive(), readRecords<SeasonRecord>(NEW_SEASON), "rookie|Champion 9 12 26-09-07,Champion 8 2 26-08-01\nStranger|Champion 1 3 26-08-01")

    private fun playSeries() = library.update(readRecords<List<GameRecord>>((1..3).joinToString(",", "[", "]") { feedRow(it) }), emptyList())

    @Test
    fun countsDaysLikeACalendar() {
        assertEquals(0.0, dayOf("1970-01-01"))
        assertEquals(20819.5, dayOf("2027-01-01 12:00:00"))
        assertEquals(dayOf("2024-02-29") + 1, dayOf("2024-03-01"))
    }

    @Test
    fun fieldsTheNewRosterBeforeItPlays() {
        val directory = directoryOf(library.archive, library.season)
        val [north, south] = directory.teams.sortedBy { it.id }
        val rookie = directory.players.first { it.name == "Rookie" }
        assertTrue(south.current && !north.current)
        assertEquals(rookie.id, south.players[2])
        assertEquals(14, rookie.games)
        assertEquals(listOf(north.id, south.id), directory.fixtures.single().teams.toList())
    }

    @Test
    fun keepsKnownNamesWhenNewGamesArrive() {
        val rookie = library.season.rosters.getValue(1)[2]
        playSeries()
        val [north, south] = library.archive.series.last().games.first().lineups
        assertEquals(listOf(0, 1), listOf(north.team, south.team))
        assertEquals(rookie, south.players[2])
        assertEquals("K'Sante", library.archive.catalog.champions[north.picks.last()])
        assertEquals(6, directoryOf(library.archive, library.season).teams.first { it.id == 1 }.players[1])
    }

    @Test
    fun secondDivisionGamesCountOnlyFromTheNewSeason() {
        val briefing = Briefing(library.archive, library.season)
        val rookie = library.season.rosters.getValue(1)[2]
        fun gamesOnRecord(before: Int) = briefing.brief(
            BriefRequest(arrayOf(0, 1), arrayOf(arrayOf(0, 1, 2, 3, 4), arrayOf(5, 6, rookie, 8, 9)), 3, before, 20835.0, 1, emptyArray())
        ).sides[1].seats[2].games
        assertEquals(14, gamesOnRecord(-1))
        assertEquals(0, gamesOnRecord(5))
    }

    @Test
    fun readingTheFeedTwiceAddsNothing() {
        playSeries()
        val once = library.archive.series.size
        playSeries()
        assertEquals(once, library.archive.series.size)
    }

    @Test
    fun forecastsAreCheckedAgainstTheLateGames() {
        playSeries()
        val series = library.archive.series.last()
        val request = BriefRequest(
            teams = series.teams.toTypedArray(),
            players = series.games.first().lineups.map { it.players.toTypedArray() }.toTypedArray(),
            bestOf = 3,
            beforeSeries = series.index,
            day = 0.0,
            blocks = 1,
            checkIns = emptyArray(),
        )
        val forecast = Briefing(library.archive).forecast(request)
        val check = forecast.checked.single()
        assertEquals(2, check.game)
        assertEquals(PLAYERS_WITH_HISTORY, check.picks)
        assertTrue(check.forecast in 0.0..forecast.expected.sumOf { it[2] })
    }

    @Test
    fun plansForATeamThatNeverPlayedPro() {
        val id = 1_000_007
        library.field(listOf(OwnTeam(id, "Night School", List(ROLES) { OwnPlayer("Friend $it", listOf(ChampionCount(it, 30), ChampionCount(it + 10, 2))) })))
        playSeries()
        val directory = directoryOf(library.archive, library.season)
        val team = directory.teams.single { it.own }
        assertEquals("Night School", team.name)
        assertEquals(listOf(id, id * ROLES), listOf(team.id, team.players.first()))
        assertEquals("Friend 3", directory.players.first { it.id == team.players[3] }.name)

        val rival = directory.teams.first { it.id == 0 }
        val request = BriefRequest(arrayOf(id, rival.id), arrayOf(team.players, rival.players), 5, -1, 20835.0, 2, emptyArray())
        val seats = Briefing(library.archive, library.season).brief(request).sides[0].seats
        assertEquals(List(ROLES) { 32 }, seats.map { it.games })
        assertEquals(listOf(30, 2), listOf(0, 10).map { champion -> seats[0].champions.first { it.champion == champion }.experience })
        assertTrue(seats.all { it.thin[4] > it.thin[0] })
    }
}
