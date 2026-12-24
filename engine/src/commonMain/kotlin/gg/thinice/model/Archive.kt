package gg.thinice.model

const val ROLES = 5
const val SEATS = 10
const val MISSING = -1

class Catalog(
    val champions: List<String>,
    val players: List<String>,
    val teams: List<String>,
    val events: List<String>,
) {
    companion object {
        val EMPTY = Catalog(emptyList(), emptyList(), emptyList(), emptyList())
    }
}

class Lineup(
    val team: Int,
    val players: List<Int>,
    val picks: List<Int>,
    val bans: List<Int>,
)

class Game(
    val lineups: List<Lineup>,
    val winner: Int,
) {
    val picks: List<Int> get() = lineups.flatMap { it.picks }

    fun lineupOf(team: Int): Lineup = lineups.first { it.team == team }
}

class Series(
    val index: Int,
    val day: Double,
    val event: Int,
    val bestOf: Int,
    val games: List<Game>,
) {
    val teams: List<Int> get() = games.first().lineups.map { it.team }

    fun winsOf(team: Int): Int = games.count { it.winner == team }
}

class Archive(
    val catalog: Catalog,
    val series: List<Series>,
)
