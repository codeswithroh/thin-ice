package gg.thinice.planner

import gg.thinice.forecast.Route

class Squeeze(val seat: Int, val champions: List<Int>, val ladder: List<Double>, val thinByStep: List<DoubleArray>) {
    val gained: Double get() = ladder.last() - ladder.first()
}

class PressurePlanner(private val exposure: Exposure, private val seats: IntRange) {
    fun squeezes(depth: Int): List<Squeeze> = seats.map { squeeze(it, depth) }.sortedByDescending { it.gained }

    private fun squeeze(index: Int, depth: Int): Squeeze {
        val opening = exposure.seat(index)
        var late = opening
        val thinByStep = mutableListOf(exposure.outlook(index).thin)
        val removed = mutableListOf<Int>()
        val ladder = mutableListOf(exposure.lateSum(thinByStep.first()))
        repeat(depth) {
            val [champion, thin] = late.pool.indices.asSequence()
                .filter { !late.isThin[it] && late.pool[it] > 0 }
                .sortedByDescending { exposure.lateChance(exposure.outlook(index), it) }
                .take(CANDIDATES)
                .map { it to exposure.thinByGame(index, Route(opening, late.without(it))) }
                .maxByOrNull { [_, result] -> exposure.lateSum(result) }
                ?.takeIf { [_, result] -> exposure.lateSum(result) > ladder.last() }
                ?: return@repeat
            late = late.without(champion)
            thinByStep += thin
            removed += champion
            ladder += exposure.lateSum(thin)
        }
        return Squeeze(index, removed, ladder, thinByStep)
    }

    private companion object {
        const val CANDIDATES = 6
    }
}
