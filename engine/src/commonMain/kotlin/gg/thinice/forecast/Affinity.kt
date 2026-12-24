package gg.thinice.forecast

class Affinity(champions: Int) {
    val worldwide = DoubleArray(champions)
    val region = DoubleArray(champions)
    val recent = DoubleArray(champions)
    val habit = DoubleArray(champions)

    fun total() = DoubleArray(worldwide.size, ::weightOf)

    fun sharesOf(champion: Int): List<Double> {
        val weight = weightOf(champion)
        return partsOf(champion).map { if (weight > 0) it / weight else 0.0 }
    }

    private fun partsOf(champion: Int) = listOf(worldwide, region, recent, habit).map { it[champion] }

    private fun weightOf(champion: Int) = worldwide[champion] + region[champion] + recent[champion] + habit[champion]
}
