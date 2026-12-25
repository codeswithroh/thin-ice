package gg.thinice.view

import gg.thinice.model.Archive
import gg.thinice.model.Fixture
import gg.thinice.model.Season
import gg.thinice.model.Series

fun directoryOf(archive: Archive, season: Season): DirectoryView {
    val lastByTeam = mutableMapOf<Int, Series>()
    val gamesByTeam = mutableMapOf<Int, Int>()
    val players = mutableMapOf<Int, PlayerView>()
    archive.series.forEach { series ->
        series.teams.forEach { lastByTeam[it] = series }
        series.games.flatMap { it.lineups }.forEach { lineup ->
            gamesByTeam[lineup.team] = (gamesByTeam[lineup.team] ?: 0) + 1
            lineup.players.forEachIndexed { role, player ->
                val games = (players[player]?.games ?: 0) + 1
                players[player] = PlayerView(player, displayName(archive.catalog.players[player]), role, lineup.team, games, series.day)
            }
        }
    }
    val ownTeams = season.own.associateBy { it.id }
    val ownPlayers = season.own.flatMap { it.playerNames().entries }.associate { it.key to it.value }
    val playerName = { player: Int -> ownPlayers[player] ?: displayName(archive.catalog.players[player]) }
    val signed = season.rosters.filterKeys { (lastByTeam[it]?.day ?: 0.0) < season.asOf }
    val priorGames = season.priors.groupingBy { it.player }.fold(0) { total, prior -> total + prior.games }
    signed.forEach { [team, five] ->
        five.forEachIndexed { role, player ->
            val before = players[player]
            val games = (before?.games ?: 0) + (priorGames[player] ?: 0)
            players[player] = PlayerView(player, playerName(player), role, team, games, before?.lastDay ?: 0.0)
        }
    }
    val teams = (lastByTeam.keys + signed.keys).map { team ->
        val last = lastByTeam[team]
        val lineup = signed[team] ?: last!!.games.last().lineupOf(team).players
        TeamView(
            id = team,
            name = ownTeams[team]?.name ?: archive.catalog.teams[team],
            lastDay = last?.day ?: 0.0,
            players = lineup.toTypedArray(),
            games = gamesByTeam[team] ?: 0,
            current = team in signed || last!!.day >= season.asOf,
            own = team in ownTeams,
        )
    }
    return DirectoryView(
        champions = archive.catalog.champions.toTypedArray(),
        events = archive.catalog.events.toTypedArray(),
        teams = teams.sortedByDescending { it.lastDay }.toTypedArray(),
        players = players.values.sortedByDescending { it.games }.toTypedArray(),
        series = archive.series.filter { it.bestOf >= 3 }.map(::seriesView).toTypedArray(),
        fixtures = season.fixtures.filter { it.teams.first() != it.teams.last() }.map(::fixtureView).toTypedArray(),
        games = archive.series.sumOf { it.games.size },
        seasonStart = season.asOf,
    )
}

private fun seriesView(series: Series) = SeriesView(
    index = series.index,
    day = series.day,
    event = series.event,
    bestOf = series.bestOf,
    teams = series.teams.toTypedArray(),
    wins = series.teams.map(series::winsOf).toTypedArray(),
    players = series.teams.map { series.games.first().lineupOf(it).players.toTypedArray() }.toTypedArray(),
)

private fun fixtureView(fixture: Fixture) = FixtureView(fixture.day, fixture.event, fixture.bestOf, fixture.teams.toTypedArray())

private fun displayName(name: String) = name.substringBefore(" (")
