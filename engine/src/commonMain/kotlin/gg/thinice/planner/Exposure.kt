package gg.thinice.planner

import gg.thinice.forecast.LATE_FROM
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Outlook
import gg.thinice.forecast.Route
import gg.thinice.forecast.Seat
import gg.thinice.forecast.Simulation

class Exposure(val matchup: Matchup, private val simulation: Simulation, bestOf: Int) {
    val reach: DoubleArray = matchup.reach(bestOf)
    val isOpen: Boolean = reach.getOrElse(matchup.score.played) { 0.0 } > 0
    private val outlooks = matchup.seats.indices.map(simulation::outlook)

    fun seat(index: Int): Seat = matchup.seats[index]

    fun outlook(index: Int): Outlook = outlooks[index]

    fun outlook(index: Int, seat: Seat): Outlook = simulation.outlook(index, seat)

    fun thinByGame(index: Int, route: Route): DoubleArray = simulation.thinByGame(index, route)

    fun lateThin(outlook: Outlook): Double = lateSum(outlook.thin)

    fun lateChance(outlook: Outlook, champion: Int): Double = lateSum(DoubleArray(outlook.picks.size) { outlook.picks[it][champion] })

    fun lateSum(byGame: DoubleArray): Double = sumFrom(LATE_FROM, byGame)

    fun sumFrom(game: Int, byGame: DoubleArray): Double = (game until reach.size).sumOf { reach[it] * byGame[it] }
}
