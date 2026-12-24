package gg.thinice.planner

import gg.thinice.forecast.Route
import gg.thinice.forecast.Seat
import gg.thinice.model.MISSING

class SpendChoice(val champion: Int, val chance: Double, val price: Double)

class BanChoice(val seat: Int, val champion: Int, val before: Double, val after: Double) {
    val gained: Double get() = after - before
}

class NextGamePlanner(private val exposure: Exposure) {
    private val game = exposure.matchup.score.played

    fun spending(index: Int): List<SpendChoice> {
        val seat = exposure.seat(index)
        val saved = riskAfter(index, seat, MISSING)
        return likeliest(index).map { SpendChoice(it, chanceOf(index, it), (riskAfter(index, seat, it) - saved).coerceAtLeast(0.0)) }
    }

    fun bans(seats: IntRange, count: Int): List<BanChoice> = seats.flatMap { index ->
        val seat = exposure.seat(index)
        val before = exposure.outlook(index).thin[game]
        likeliest(index).filterNot { seat.isThin[it] }.map { champion ->
            BanChoice(index, champion, before, exposure.thinByGame(index, Route(seat, seat.without(champion), game))[game])
        }
    }.sortedByDescending { it.gained }.take(count)

    private fun riskAfter(index: Int, seat: Seat, opening: Int): Double =
        exposure.sumFrom(game + 1, exposure.thinByGame(index, Route(seat, changesIn = game + 1, opening = opening)))

    private fun likeliest(index: Int): List<Int> {
        val picks = exposure.outlook(index).picks[game]
        val [thin, settled] = picks.indices.filter { picks[it] > 0 }.sortedByDescending { picks[it] }.partition { exposure.seat(index).isThin[it] }
        return settled.take(SETTLED_LISTED) + thin.take(THIN_LISTED)
    }

    private fun chanceOf(index: Int, champion: Int) = exposure.outlook(index).picks[game][champion]

    private companion object {
        const val SETTLED_LISTED = 5
        const val THIN_LISTED = 3
    }
}
