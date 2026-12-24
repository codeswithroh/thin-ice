package gg.thinice.view

import gg.thinice.model.Archive
import gg.thinice.model.Series

fun directoryOf(archive: Archive): DirectoryView {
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
    val teams = lastByTeam.map { [team, series] ->
        val roster = series.games.last().lineupOf(team).players
        TeamView(team, archive.catalog.teams[team], series.event, series.day, roster.toTypedArray(), gamesByTeam.getValue(team))
    }
    return DirectoryView(
        champions = archive.catalog.champions.toTypedArray(),
        events = archive.catalog.events.toTypedArray(),
        teams = teams.sortedByDescending { it.lastDay }.toTypedArray(),
        players = players.values.sortedByDescending { it.games }.toTypedArray(),
        series = archive.series.filter { it.bestOf >= 3 }.map(::seriesView).toTypedArray(),
        games = archive.series.sumOf { it.games.size },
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

private fun displayName(name: String) = name.substringBefore(" (")
