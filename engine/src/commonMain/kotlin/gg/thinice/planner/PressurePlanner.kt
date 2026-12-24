package gg.thinice.planner

class Squeeze(val seat: Int, val champions: List<Int>, val ladder: List<Double>, val before: DoubleArray, val after: DoubleArray) {
    val gained: Double get() = ladder.last() - ladder.first()
}

class PressurePlanner(private val exposure: Exposure, private val seats: IntRange) {
    fun squeezes(depth: Int): List<Squeeze> = seats.map { squeeze(it, depth) }.sortedByDescending { it.gained }

    private fun squeeze(index: Int, depth: Int): Squeeze {
        val opening = exposure.seat(index)
        var late = opening
        var thin = exposure.outlook(index).thin
        val removed = mutableListOf<Int>()
        val ladder = mutableListOf(exposure.lateSum(thin))
        repeat(depth) {
            val best = late.pool.indices
                .filter { !late.isThin[it] && late.pool[it] > 0 }
                .sortedByDescending { exposure.lateChance(exposure.outlook(index), it) }
                .take(CANDIDATES)
                .map { champion -> champion to exposure.thinByGame(index, opening, late.without(champion)) }
                .maxByOrNull { (_, result) -> exposure.lateSum(result) }
                ?.takeIf { (_, result) -> exposure.lateSum(result) > ladder.last() }
                ?: return@repeat
            late = late.without(best.first)
            thin = best.second
            removed += best.first
            ladder += exposure.lateSum(thin)
        }
        return Squeeze(index, removed, ladder, exposure.outlook(index).thin, thin)
    }

    private companion object {
        const val CANDIDATES = 6
    }
}
