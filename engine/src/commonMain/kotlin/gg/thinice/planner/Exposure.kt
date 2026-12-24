package gg.thinice.planner

import gg.thinice.forecast.LATE_FROM
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Outlook
import gg.thinice.forecast.Seat
import gg.thinice.forecast.Simulation

class Exposure(private val matchup: Matchup, private val simulation: Simulation, bestOf: Int) {
    val reach: DoubleArray = matchup.reach(bestOf)
    private val outlooks = matchup.seats.indices.map(simulation::outlook)

    fun seat(index: Int): Seat = matchup.seats[index]

    fun outlook(index: Int): Outlook = outlooks[index]

    fun outlook(index: Int, seat: Seat): Outlook = simulation.outlook(index, seat)

    fun thinByGame(index: Int, seat: Seat, lateSeat: Seat = seat): DoubleArray = simulation.thinByGame(index, seat, lateSeat)

    fun lateThin(outlook: Outlook): Double = lateSum(outlook.thin)

    fun lateChance(outlook: Outlook, champion: Int): Double = lateSum(DoubleArray(outlook.picks.size) { outlook.picks[it][champion] })

    fun lateSum(byGame: DoubleArray): Double = (LATE_FROM until reach.size).sumOf { reach[it] * byGame[it] }
}
