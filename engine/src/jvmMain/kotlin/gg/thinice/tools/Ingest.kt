package gg.thinice.tools

import gg.thinice.model.Archive
import gg.thinice.model.ArchiveFormat
import gg.thinice.model.Catalog
import gg.thinice.model.Game
import gg.thinice.model.Lineup
import gg.thinice.model.MISSING
import gg.thinice.model.ROLES
import gg.thinice.model.Series
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import java.io.File
import java.time.LocalDateTime
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter

@Serializable
private class GameRecord(
    @SerialName("MatchId") val match: String,
    @SerialName("Tournament") val tournament: String,
    @SerialName("DateTime UTC") val playedAt: String,
    @SerialName("Team1") val team1: String,
    @SerialName("Team2") val team2: String,
    @SerialName("WinTeam") val winner: String? = null,
    @SerialName("Team1Picks") val picks1: List<String>? = null,
    @SerialName("Team2Picks") val picks2: List<String>? = null,
    @SerialName("Team1Bans") val bans1: List<String>? = null,
    @SerialName("Team2Bans") val bans2: List<String>? = null,
    @SerialName("Team1Players") val players1: List<String>? = null,
    @SerialName("Team2Players") val players2: List<String>? = null,
    @SerialName("N GameInMatch") val number: Int,
    @SerialName("BestOf") val bestOf: Int,
) {
    val isComplete: Boolean
        get() = (winner == team1 || winner == team2) && listOf(picks1, picks2, players1, players2).all { it?.size == ROLES }
}

private class NameIndex {
    private val ids = linkedMapOf<String, Int>()
    val names: List<String> get() = ids.keys.toList()

    fun idOf(name: String): Int = ids.getOrPut(name) { ids.size }
}

private class Packer {
    private val champions = NameIndex()
    private val players = NameIndex()
    private val teams = NameIndex()
    private val events = NameIndex()

    fun pack(records: List<GameRecord>): Archive {
        val series = records.filter { it.isComplete }.groupBy { it.match }.values
            .map { it.sortedBy(GameRecord::number) }
            .sortedBy { it.first().playedAt }
            .mapIndexed(::packSeries)
        return Archive(Catalog(champions.names, players.names, teams.names, events.names), series)
    }

    private fun packSeries(index: Int, games: List<GameRecord>): Series = with(games.first()) {
        Series(index, dayOf(playedAt), events.idOf(tournament), bestOf, games.map(::packGame))
    }

    private fun packGame(record: GameRecord): Game = with(record) {
        Game(
            lineups = listOf(lineup(team1, players1, picks1, bans1), lineup(team2, players2, picks2, bans2)),
            winner = teams.idOf(winner!!),
        )
    }

    private fun lineup(team: String, five: List<String>?, picks: List<String>?, bans: List<String>?) = Lineup(
        team = teams.idOf(team),
        players = five.orEmpty().map(players::idOf),
        picks = picks.orEmpty().map(champions::idOf),
        bans = List(ROLES) { bans?.getOrNull(it)?.takeIf(::isChampion)?.let(champions::idOf) ?: MISSING },
    )

    private fun isChampion(name: String) = name.isNotBlank() && name != "None" && name != "Missing Data"

    private fun dayOf(playedAt: String): Double =
        LocalDateTime.parse(playedAt, TIMESTAMP).toEpochSecond(ZoneOffset.UTC) / SECONDS_PER_DAY

    private companion object {
        const val SECONDS_PER_DAY = 86_400.0
        val TIMESTAMP: DateTimeFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")
    }
}

fun main() {
    val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
    }
    val records = json.decodeFromString<List<GameRecord>>(File("data/raw/games.json").readText())
    val archive = Packer().pack(records)
    File("data/archive.txt").writeText(ArchiveFormat.write(archive))
    println("Packed ${archive.series.sumOf { it.games.size }} games in ${archive.series.size} series, ${archive.catalog.champions.size} champions")
}
