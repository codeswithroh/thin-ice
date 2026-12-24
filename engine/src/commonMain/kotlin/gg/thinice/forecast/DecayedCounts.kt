package gg.thinice.forecast

import kotlin.math.pow

private const val EPOCH = 20000.0

fun halved(days: Double, halfLife: Double): Double = 0.5.pow(days / halfLife)

class DecayedCounts(size: Int, private val halfLife: Double) {
    private val weights = DoubleArray(size)

    fun add(index: Int, day: Double) {
        weights[index] += halved(EPOCH - day, halfLife)
    }

    fun shares(): DoubleArray = scaledBy(weights.sum())

    fun relativeToTop(): DoubleArray = scaledBy(weights.max())

    private fun scaledBy(total: Double): DoubleArray {
        val divisor = total.takeIf { it > 0 } ?: 1.0
        return DoubleArray(weights.size) { weights[it] / divisor }
    }
}
