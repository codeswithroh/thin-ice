package gg.thinice.tools

import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.sqrt

class Observation(val features: DoubleArray, val won: Boolean, val cluster: Int)

class LogisticFit(private val observations: List<Observation>) {
    private val width = observations.first().features.size + 1
    private val rows = observations.map { doubleArrayOf(1.0, *it.features) }
    val coefficients: DoubleArray = solve()
    val standardErrors: DoubleArray = clusteredErrors()

    fun probability(row: Int): Double = logistic(rows[row].indices.sumOf { rows[row][it] * coefficients[it] })

    val averageSlope: Double get() = rows.indices.map { probability(it) }.map { it * (1 - it) }.average()

    private fun solve(): DoubleArray {
        val beta = DoubleArray(width)
        repeat(MAX_STEPS) {
            val chances = rows.map { row -> logistic(row.indices.sumOf { row[it] * beta[it] }) }
            val gradient = DoubleArray(width) { column -> rows.indices.sumOf { rows[it][column] * (outcome(it) - chances[it]) } }
            val step = information(chances).inverse().times(gradient)
            step.forEachIndexed { index, value -> beta[index] += value }
            if (step.all { abs(it) < TOLERANCE }) return beta
        }
        return beta
    }

    private fun clusteredErrors(): DoubleArray {
        val chances = rows.indices.map(::probability)
        val bread = information(chances).inverse()
        val scores = rows.indices.groupBy { observations[it].cluster }.values.map { members ->
            DoubleArray(width) { column -> members.sumOf { rows[it][column] * (outcome(it) - chances[it]) } }
        }
        val meat = Array(width) { a -> DoubleArray(width) { b -> scores.sumOf { it[a] * it[b] } } }
        val correction = scores.size.toDouble() / (scores.size - 1)
        val covariance = bread.times(meat).times(bread)
        return DoubleArray(width) { sqrt(covariance[it][it] * correction) }
    }

    private fun information(chances: List<Double>) = Array(width) { a ->
        DoubleArray(width) { b -> rows.indices.sumOf { rows[it][a] * rows[it][b] * chances[it] * (1 - chances[it]) } }
    }

    private fun outcome(row: Int) = if (observations[row].won) 1.0 else 0.0

    private fun logistic(value: Double) = 1 / (1 + exp(-value))

    private companion object {
        const val MAX_STEPS = 50
        const val TOLERANCE = 1e-10
    }
}

private fun Array<DoubleArray>.times(vector: DoubleArray) = DoubleArray(size) { row -> vector.indices.sumOf { this[row][it] * vector[it] } }

private fun Array<DoubleArray>.times(other: Array<DoubleArray>) = Array(size) { row ->
    DoubleArray(other[0].size) { column -> other.indices.sumOf { this[row][it] * other[it][column] } }
}

private fun Array<DoubleArray>.inverse(): Array<DoubleArray> {
    val size = size
    val work = Array(size) { row -> this[row].copyOf(size * 2).also { it[size + row] = 1.0 } }
    repeat(size) { pivot ->
        val best = (pivot until size).maxBy { abs(work[it][pivot]) }
        work[pivot] = work[best].also { work[best] = work[pivot] }
        val scale = work[pivot][pivot]
        work[pivot].indices.forEach { work[pivot][it] /= scale }
        (0 until size).filter { it != pivot }.forEach { row ->
            val factor = work[row][pivot]
            work[row].indices.forEach { work[row][it] -= factor * work[pivot][it] }
        }
    }
    return Array(size) { work[it].copyOfRange(size, size * 2) }
}
