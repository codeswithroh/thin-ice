package gg.thinice

import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Seat
import gg.thinice.forecast.Side
import gg.thinice.model.Archive
import gg.thinice.model.Catalog
import gg.thinice.model.Game
import gg.thinice.model.Lineup
import gg.thinice.model.MISSING
import gg.thinice.model.ROLES
import gg.thinice.model.Series

const val CHAMPIONS = 150

private fun lineup(team: Int, firstPick: Int) = Lineup(
    team = team,
    players = List(ROLES) { team * ROLES + it },
    picks = List(ROLES) { firstPick + it },
    bans = List(ROLES) { if (it == 0) CHAMPIONS - 1 - team else MISSING },
)

fun game(number: Int, winner: Int) = Game(listOf(lineup(0, number * 10), lineup(1, number * 10 + ROLES)), winner)

fun series(index: Int, day: Double, winners: List<Int>, bestOf: Int = 5) =
    Series(index, day, 0, bestOf, winners.mapIndexed { number, winner -> game(number, winner) })

fun archive(count: Int = 12) = Archive(
    catalog = Catalog(
        champions = List(CHAMPIONS) { "Champion $it" },
        players = List(ROLES * 2) { "Player $it (Name $it)" },
        teams = listOf("North", "South"),
        events = listOf("Cup"),
    ),
    series = List(count) { series(it, 20000.0 + it * 7, listOf(0, 1, 0, 1, it % 2)) },
)

fun seat(player: Int, role: Int, comfortable: IntRange): Seat {
    val pool = DoubleArray(CHAMPIONS) { if (it % ROLES == role) 0.3 else 0.0 }
    val experience = IntArray(CHAMPIONS)
    comfortable.map { it * ROLES + role }.forEach {
        pool[it] = 6.0
        experience[it] = 12
    }
    return Seat(player, role, pool, experience, DoubleArray(CHAMPIONS) { 1.0 })
}

fun matchup(shallow: IntRange = 0..1, deep: IntRange = 0..8): Matchup {
    val bans = DoubleArray(CHAMPIONS) { 1.0 }
    return Matchup(
        sides = listOf(
            Side(0, List(ROLES) { seat(it, it, if (it == 2) shallow else deep) }, bans),
            Side(1, List(ROLES) { seat(it + ROLES, it, deep) }, bans),
        ),
        gameWinChance = 0.5,
    )
}
