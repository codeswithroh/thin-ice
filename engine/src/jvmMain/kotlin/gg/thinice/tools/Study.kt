package gg.thinice.tools

import gg.thinice.forecast.LATE_FROM
import gg.thinice.forecast.Ledger
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.ROSTER_A
import gg.thinice.forecast.ROSTER_B
import gg.thinice.forecast.Score
import gg.thinice.forecast.Simulation
import gg.thinice.forecast.THIN_BELOW
import gg.thinice.model.Archive
import gg.thinice.model.ArchiveFormat
import gg.thinice.model.ROLES
import gg.thinice.model.SEATS
import gg.thinice.model.Series
import gg.thinice.planner.Exposure
import gg.thinice.planner.PracticePlanner
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.runBlocking
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.io.File
import java.time.LocalDate
import kotlin.math.pow
import kotlin.time.measureTimedValue

private const val ESTABLISHED_GAMES = 40
private const val STUDY_RUNS = 200
private const val STUDY_SEED = 7
private const val Z_95 = 1.96
private const val BINS = 10
private const val LIST_LENGTH = 5
private const val TEAM_BLOCKS = 8
private val REPORT_JSON = Json { prettyPrint = true }
private const val NEWCOMER = -1
private val HOLDOUT_FROM = LocalDate.of(2026, 3, 1).toEpochDay().toDouble()

@Serializable
class CostEstimate(val games: Int, val pointsPerThinPick: Double, val low: Double, val high: Double, val z: Double)

@Serializable
class ThinByGame(val game: Int, val teams: Int, val average: Double, val shareWithAny: Double, val shareWithTwo: Double)

@Serializable
class ExperienceStep(val label: String, val picks: Int, val points: Double)

@Serializable
class CalibrationBin(val forecast: Double, val observed: Double, val picks: Int)

@Serializable
class PlanCheck(val size: Int, val covered: Double, val coveredByMeta: Double)

@Serializable
class ForecastCheck(
    val series: Int,
    val picks: Int,
    val bins: List<CalibrationBin>,
    val error: Double,
    val baselineError: Double,
    val betweenGamesError: Double,
    val thinPicks: Int,
    val playerList: PlanCheck,
    val teamPlan: PlanCheck,
)

@Serializable
class StudyReport(
    val games: Int,
    val series: Int,
    val early: CostEstimate,
    val late: CostEstimate,
    val thinByGame: List<ThinByGame>,
    val experience: List<ExperienceStep>,
    val forecast: ForecastCheck,
)

private class DraftRow(val series: Int, val game: Int, val ratingEdge: Double, val scoreEdge: Double, val won: Boolean, val counts: List<List<Int>>) {
    val thin: List<Int> = counts.map { side -> side.count { it < THIN_BELOW } }
}

private class SeriesSnapshot(val series: Series, val matchup: Matchup, val rolePopularity: List<DoubleArray>)

private class SeatCheck(
    val forecast: Double,
    val betweenGames: Double,
    val game: Int,
    val thin: Boolean,
    val playerList: Boolean,
    val playerMeta: Boolean,
    val teamPlan: Boolean,
    val teamMeta: Boolean,
)

private class Replay(archive: Archive) {
    val rows = mutableListOf<DraftRow>()
    val snapshots = mutableListOf<SeriesSnapshot>()

    init {
        val ledger = Ledger(archive.catalog)
        archive.series.forEach { series ->
            if (series.isSettled(ledger)) {
                rows += rowsOf(series, ledger)
                if (series.day >= HOLDOUT_FROM && series.games.size > LATE_FROM) {
                    val lineups = series.games.first().lineups
                    snapshots += SeriesSnapshot(
                        series = series,
                        matchup = Matchup.of(ledger, series.day, lineups.map { it.team }, lineups.map { it.players }),
                        rolePopularity = List(ROLES) { ledger.affinityOf(NEWCOMER, it, series.day).total() },
                    )
                }
            }
            ledger.record(series)
        }
    }

    private fun Series.isSettled(ledger: Ledger) =
        games.all { game -> game.lineups.flatMap { it.players }.all { ledger.appearancesOf(it).size >= ESTABLISHED_GAMES } }

    private fun rowsOf(series: Series, ledger: Ledger): List<DraftRow> {
        val wins = series.teams.associateWith { 0 }.toMutableMap()
        return series.games.mapIndexed { number, game ->
            val [first, second] = game.lineups
            DraftRow(
                series = series.index,
                game = number,
                ratingEdge = (ledger.ratingOf(first.team) - ledger.ratingOf(second.team)) / Ledger.RATING_SCALE,
                scoreEdge = (wins.getValue(first.team) - wins.getValue(second.team)).toDouble(),
                won = game.winner == first.team,
                counts = game.lineups.map { side -> side.players.zip(side.picks) { player, pick -> ledger.experienceOf(player)[pick] } },
            ).also { wins[game.winner] = wins.getValue(game.winner) + 1 }
        }
    }
}

private fun costOf(rows: List<DraftRow>): CostEstimate {
    val fit = LogisticFit(rows.map { Observation(doubleArrayOf(it.ratingEdge, it.scoreEdge, (it.thin[0] - it.thin[1]).toDouble()), it.won, it.series) })
    val scale = fit.averageSlope * 100
    val slope = fit.coefficients.last()
    val error = fit.standardErrors.last()
    return CostEstimate(rows.size, slope * scale, (slope - Z_95 * error) * scale, (slope + Z_95 * error) * scale, slope / error)
}

private fun thinByGame(rows: List<DraftRow>) = rows.groupBy { it.game }.toSortedMap().map { [game, members] ->
    val counts = members.flatMap { it.thin }
    ThinByGame(game + 1, counts.size, counts.average(), counts.count { it >= 1 } / counts.size.toDouble(), counts.count { it >= 2 } / counts.size.toDouble())
}

private fun experienceSteps(rows: List<DraftRow>): List<ExperienceStep> {
    val fit = LogisticFit(rows.map { Observation(doubleArrayOf(it.ratingEdge, it.scoreEdge), it.won, it.series) })
    val steps = listOf(0..0, 1..1, 2..2, 3..4, 5..9, 10..19, 20..Int.MAX_VALUE)
    val residuals = rows.flatMapIndexed { index, row ->
        val surprise = (if (row.won) 1.0 else 0.0) - fit.probability(index)
        row.counts.flatMapIndexed { side, counts -> counts.map { it to if (side == 0) surprise else -surprise } }
    }
    return steps.map { step ->
        val members = residuals.filter { it.first in step }
        val label = when {
            step.last == Int.MAX_VALUE -> "${step.first}+"
            step.first == step.last -> "${step.first}"
            else -> "${step.first}-${step.last}"
        }
        ExperienceStep(label, members.size, members.map { it.second }.average() * 100)
    }
}

private fun popularThinPicks(roster: IntRange, exposure: Exposure, snapshot: SeriesSnapshot): List<Pair<Int, Int>> = roster.flatMap { index ->
    val seat = exposure.seat(index)
    seat.support.filter { seat.isThin[it] }.map { champion -> (index to champion) to snapshot.rolePopularity[seat.role][champion] }
}.sortedByDescending { it.second }.map { it.first }

private fun exposureBefore(snapshot: SeriesSnapshot, game: Int): Exposure {
    val finished = snapshot.series.games.take(game)
    val wins = finished.count { it.winner == snapshot.matchup.sides.first().team }
    val matchup = snapshot.matchup.after(Score(wins, game - wins), finished.flatMap { it.picks }.toSet())
    return Exposure(matchup, Simulation(matchup, STUDY_RUNS, STUDY_SEED), snapshot.series.bestOf)
}

private fun checkSeries(snapshot: SeriesSnapshot): List<SeatCheck> {
    val exposure = Exposure(snapshot.matchup, Simulation(snapshot.matchup, STUDY_RUNS, STUDY_SEED), snapshot.series.bestOf)
    val planner = PracticePlanner(exposure, 0 until SEATS)
    val rosters = listOf(ROSTER_A, ROSTER_B)
    val teamPlans = rosters.flatMap { roster -> PracticePlanner(exposure, roster).plan(TEAM_BLOCKS).map { it.seat to it.champion } }.toSet()
    val teamMeta = rosters.flatMap { roster -> popularThinPicks(roster, exposure, snapshot).take(TEAM_BLOCKS) }.toSet()
    val resumed = (LATE_FROM until snapshot.series.games.size).associateWith { exposureBefore(snapshot, it) }
    return (0 until SEATS).flatMap { index ->
        val seat = exposure.seat(index)
        val outlook = exposure.outlook(index)
        val planned = planner.options.getValue(index).take(LIST_LENGTH).map { it.champion }
        val popular = popularThinPicks(index..index, exposure, snapshot).take(LIST_LENGTH).map { it.second }
        snapshot.series.games.withIndex().drop(LATE_FROM).mapNotNull { [number, game] ->
            val lineup = game.lineups.first { it.team == snapshot.matchup.sides[index / ROLES].team }
            if (lineup.players[seat.role] != seat.player) return@mapNotNull null
            val pick = lineup.picks[seat.role]
            val thin = seat.isThin[pick]
            SeatCheck(
                forecast = outlook.thin[number],
                betweenGames = resumed.getValue(number).outlook(index).thin[number],
                game = number,
                thin = thin,
                playerList = pick in planned,
                playerMeta = pick in popular,
                teamPlan = (index to pick) in teamPlans,
                teamMeta = (index to pick) in teamMeta,
            )
        }
    }
}

private fun forecastCheck(snapshots: List<SeriesSnapshot>, history: List<DraftRow>): ForecastCheck = runBlocking(Dispatchers.Default) {
    val checks = coroutineScope { snapshots.map { async { checkSeries(it) } }.awaitAll() }.flatten()
    val thin = checks.filter { it.thin }
    val baseline = history.groupBy { it.game }.mapValues { [_, rows] -> rows.flatMap { it.thin }.average() / ROLES }
    val bins = checks.groupBy { (it.forecast * BINS).toInt().coerceAtMost(BINS - 1) }.toSortedMap().values.map { members ->
        CalibrationBin(members.map { it.forecast }.average(), members.count { it.thin } / members.size.toDouble(), members.size)
    }
    ForecastCheck(
        series = snapshots.size,
        picks = checks.size,
        bins = bins,
        error = brier(checks) { it.forecast },
        baselineError = brier(checks) { baseline.getValue(it.game) },
        betweenGamesError = brier(checks) { it.betweenGames },
        thinPicks = thin.size,
        playerList = PlanCheck(LIST_LENGTH, shareOf(thin, SeatCheck::playerList), shareOf(thin, SeatCheck::playerMeta)),
        teamPlan = PlanCheck(TEAM_BLOCKS, shareOf(thin, SeatCheck::teamPlan), shareOf(thin, SeatCheck::teamMeta)),
    )
}

private fun brier(checks: List<SeatCheck>, forecast: (SeatCheck) -> Double) = checks.map { (forecast(it) - outcome(it.thin)).pow(2) }.average()

private fun shareOf(checks: List<SeatCheck>, matches: (SeatCheck) -> Boolean) = checks.count(matches) / checks.size.toDouble()

private fun outcome(happened: Boolean) = if (happened) 1.0 else 0.0

fun main() {
    val [report, elapsed] = measureTimedValue {
        val archive = ArchiveFormat.read(File("data/archive.txt").readText())
        val replay = Replay(archive)
        val [late, early] = replay.rows.partition { it.game >= LATE_FROM }
        val holdoutStart = archive.series.first { it.day >= HOLDOUT_FROM }.index
        StudyReport(
            games = archive.series.sumOf { it.games.size },
            series = archive.series.size,
            early = costOf(early),
            late = costOf(late),
            thinByGame = thinByGame(replay.rows),
            experience = experienceSteps(late),
            forecast = forecastCheck(replay.snapshots, replay.rows.filter { it.series < holdoutStart }),
        )
    }
    val json = REPORT_JSON.encodeToString(report)
    File("data/study.json").writeText(json + "\n")
    println(json)
    println("Replayed ${report.games} games in $elapsed")
}
