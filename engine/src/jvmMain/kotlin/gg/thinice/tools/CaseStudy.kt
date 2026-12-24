package gg.thinice.tools

import gg.thinice.model.Archive
import gg.thinice.model.ArchiveFormat
import gg.thinice.model.Series
import gg.thinice.view.BriefRequest
import gg.thinice.view.BriefView
import gg.thinice.view.Briefing
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.io.File

private const val CASE_TEAM = "Cloud9"
private const val CASE_BLOCKS = 10

@Serializable
class CaseStudyView(
    val series: Int,
    val brief: BriefView,
    val champions: Map<Int, String>,
    val players: Map<Int, String>,
    val teams: Map<Int, String>,
)

private fun lastSeriesOf(archive: Archive, team: Int): Series = archive.series.last { team in it.teams }

private fun namesFor(ids: Iterable<Int>, names: List<String>) = ids.toSortedSet().associateWith { names[it].substringBefore(" (") }

private fun championsIn(brief: BriefView): Set<Int> = buildSet {
    brief.sides.flatMap { it.seats.toList() }.flatMapTo(this) { seat -> seat.champions.map { it.champion } }
    brief.plan.mapTo(this) { it.champion }
    brief.squeezes.flatMapTo(this) { it.champions.toList() }
    brief.played.flatMapTo(this) { game -> game.picks.map { it.champion } }
}

fun main() {
    val archive = ArchiveFormat.read(File("data/archive.txt").readText())
    val team = archive.catalog.teams.indexOf(CASE_TEAM)
    val series = lastSeriesOf(archive, team)
    val teams = listOf(team, series.teams.first { it != team })
    val players = teams.map { series.games.first().lineupOf(it).players }
    val request = BriefRequest(
        teams = teams.toTypedArray(),
        players = players.map { it.toTypedArray() }.toTypedArray(),
        bestOf = series.bestOf,
        beforeSeries = series.index,
        day = series.day,
        blocks = CASE_BLOCKS,
        checkIns = emptyArray(),
    )
    val brief = Briefing(archive).brief(request)
    val view = CaseStudyView(
        series = series.index,
        brief = brief,
        champions = namesFor(championsIn(brief), archive.catalog.champions),
        players = namesFor(players.flatten(), archive.catalog.players),
        teams = namesFor(teams, archive.catalog.teams),
    )
    File("data/case.json").writeText(Json.encodeToString(view) + "\n")
    println("Wrote the ${view.teams.values.joinToString(" against ")} case study")
}
