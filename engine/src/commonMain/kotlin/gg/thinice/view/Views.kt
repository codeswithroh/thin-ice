package gg.thinice.view

import kotlinx.serialization.Serializable
import kotlin.js.JsExport

@JsExport
@Serializable
class CheckIn(val player: Int, val champion: Int, val games: Int, val avoid: Boolean)

@JsExport
@Serializable
class EnteredGame(val won: Boolean, val picks: Array<Int>)

@JsExport
@Serializable
class BriefRequest(
    val teams: Array<Int>,
    val players: Array<Array<Int>>,
    val bestOf: Int,
    val beforeSeries: Int,
    val day: Double,
    val blocks: Int,
    val checkIns: Array<CheckIn>,
    val live: Boolean = false,
    val entered: Array<EnteredGame> = emptyArray(),
)

@JsExport
@Serializable
class ChampionOutlook(
    val champion: Int,
    val experience: Int,
    val scrims: Int,
    val lastPlayedDaysAgo: Int,
    val byGame: Array<Double>,
    val open: Array<Double>,
    val lateChance: Double,
)

@JsExport
@Serializable
class SeatView(
    val player: Int,
    val role: Int,
    val games: Int,
    val thin: Array<Double>,
    val lateThin: Double,
    val champions: Array<ChampionOutlook>,
)

@JsExport
@Serializable
class SideView(val team: Int, val seats: Array<SeatView>, val bans: Array<Int>)

@JsExport
@Serializable
class PracticeStep(
    val player: Int,
    val role: Int,
    val champion: Int,
    val experience: Int,
    val lateChance: Double,
    val before: Double,
    val after: Double,
    val thinBefore: Array<Double>,
    val thinAfter: Array<Double>,
    val sources: SourcesView,
)

@JsExport
@Serializable
class SourcesView(val worldwide: Double, val region: Double, val recent: Double, val habit: Double)

@JsExport
@Serializable
class ScrimView(val champions: Array<Int>, val practice: Array<Boolean>, val anchor: Array<Int>, val anchorGames: Int)

@JsExport
@Serializable
class SkipView(val player: Int, val role: Int, val champion: Int, val settled: Boolean, val experience: Int, val lateChance: Double)

@JsExport
@Serializable
class SqueezeView(
    val player: Int,
    val role: Int,
    val champions: Array<Int>,
    val ladder: Array<Double>,
    val thinByStep: Array<Array<Double>>,
)

@JsExport
@Serializable
class DraftedPick(val player: Int, val role: Int, val champion: Int, val experience: Int, val forecastRank: Int)

@JsExport
@Serializable
class PlayedGame(val winner: Int, val picks: Array<DraftedPick>)

@JsExport
@Serializable
class SpendView(val champion: Int, val experience: Int, val chance: Double, val price: Double)

@JsExport
@Serializable
class BanView(val player: Int, val role: Int, val champion: Int, val before: Double, val after: Double)

@JsExport
@Serializable
class NextGameView(val game: Int, val spending: Array<Array<SpendView>>, val bans: Array<BanView>, val threats: Array<BanView>)

@JsExport
@Serializable
class BriefView(
    val day: Double,
    val bestOf: Int,
    val reach: Array<Double>,
    val sides: Array<SideView>,
    val plan: Array<PracticeStep>,
    val scrims: Array<ScrimView>,
    val options: Array<PracticeStep>,
    val skips: Array<SkipView>,
    val squeezes: Array<SqueezeView>,
    val played: Array<PlayedGame>,
    val next: NextGameView?,
)

@JsExport
@Serializable
class TeamView(val id: Int, val name: String, val lastDay: Double, val players: Array<Int>, val games: Int, val current: Boolean, val own: Boolean)

@JsExport
@Serializable
class PlayerView(val id: Int, val name: String, val role: Int, val team: Int, val games: Int, val lastDay: Double)

@JsExport
@Serializable
class SeriesView(val index: Int, val day: Double, val event: Int, val bestOf: Int, val teams: Array<Int>, val wins: Array<Int>, val players: Array<Array<Int>>)

@JsExport
@Serializable
class FixtureView(val day: Double, val event: Int, val bestOf: Int, val teams: Array<Int>)

@JsExport
@Serializable
class ForecastView(val expected: Array<Array<Double>>, val checked: Array<GameCheck>, val error: Double)

@JsExport
@Serializable
class GameCheck(val game: Int, val picks: Int, val thin: Int, val forecast: Double)

@JsExport
@Serializable
class ChallengeRequest(val brief: BriefRequest, val seat: Int, val seed: Int, val bans: Array<Array<Int>>, val held: Array<Int>, val odds: Boolean = false)

@JsExport
@Serializable
class RoundView(val risk: Double, val champion: Int, val experience: Int, val fell: Boolean, val picks: Array<Int>)

@JsExport
@Serializable
class TargetView(val champion: Int, val experience: Int, val chance: Double, val riskIfBanned: Double)

@JsExport
@Serializable
class ChallengeView(val rounds: Array<RoundView>, val risk: Double, val targets: Array<TargetView>, val fallChance: Double)

@JsExport
@Serializable
class DirectoryView(
    val champions: Array<String>,
    val events: Array<String>,
    val teams: Array<TeamView>,
    val players: Array<PlayerView>,
    val series: Array<SeriesView>,
    val fixtures: Array<FixtureView>,
    val games: Int,
    val seasonStart: Double,
)
