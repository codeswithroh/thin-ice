package gg.thinice.planner

import gg.thinice.forecast.LATE_FROM
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Outlook
import gg.thinice.model.ROLES
import gg.thinice.model.Series

const val ESTABLISHED_GAMES = 40

class LateCheck(val game: Int, val pick: Int, val forecast: Double, val thin: Boolean) {
    val error: Double get() = squaredError(forecast, thin)
}

fun squaredError(forecast: Double, happened: Boolean): Double = (forecast - if (happened) 1.0 else 0.0).let { it * it }

fun lateChecks(matchup: Matchup, index: Int, outlook: Outlook, series: Series): List<LateCheck> {
    val seat = matchup.seats[index]
    val team = matchup.sides[index / ROLES].team
    return series.games.withIndex().drop(LATE_FROM).mapNotNull { [number, game] ->
        val lineup = game.lineupOf(team)
        val pick = lineup.picks[seat.role]
        if (lineup.players[seat.role] == seat.player) LateCheck(number, pick, outlook.thin[number], seat.isThin[pick]) else null
    }
}
