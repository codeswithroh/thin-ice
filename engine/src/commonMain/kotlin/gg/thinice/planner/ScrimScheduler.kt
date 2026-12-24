package gg.thinice.planner

import gg.thinice.forecast.Pairings
import gg.thinice.forecast.Seat

class ScrimSlot(val champion: Int, val practice: Boolean)

class Scrim(val slots: List<ScrimSlot>, val anchor: Pair<Int, Int>)

class ScrimScheduler(private val seats: List<Seat>, private val pairings: Pairings) {
    fun schedule(plan: List<PracticeChoice>): List<Scrim> {
        val practice = seats.indices.map { seat -> plan.filter { it.seat == seat }.map { it.champion } }
        val sessions = practice.maxOf { it.size }
        if (sessions == 0) return emptyList()
        val board = seats.indices.map { seat -> comfortFill(seat, practice[seat], sessions) }
        var rounds = 0
        while (rounds++ < MAX_ROUNDS && improve(board)) Unit
        return List(sessions) { session -> scrimOf(board.map { it[session] }) }
    }

    private fun comfortFill(seat: Int, practice: List<Int>, sessions: Int): MutableList<ScrimSlot> {
        val comfort = comfortOf(seat).ifEmpty { likeliest(seat, seats[seat].support.toList()) }
        val fillers = List(sessions - practice.size) { ScrimSlot(comfort[it % comfort.size], false) }
        return (practice.map { ScrimSlot(it, true) } + fillers).toMutableList()
    }

    private fun comfortOf(seat: Int): List<Int> = likeliest(seat, seats[seat].support.filterNot { seats[seat].isThin[it] })

    private fun likeliest(seat: Int, champions: List<Int>): List<Int> = champions.sortedByDescending { seats[seat].pool[it] }.take(COMFORT_CHOICES)

    private fun improve(board: List<MutableList<ScrimSlot>>): Boolean = board.indices.map { seat ->
        val row = board[seat]
        val swapped = row.indices.flatMap { first -> (first + 1 until row.size).map { first to it } }.count { [first, second] ->
            tryChange(board, listOf(first, second)) { row[first] = row[second].also { row[second] = row[first] } }
        }
        val refilled = row.indices.filterNot { row[it].practice }.count { session ->
            comfortOf(seat).filter { choice -> row.none { it.champion == choice } }.any { choice ->
                tryChange(board, listOf(session)) { row[session] = ScrimSlot(choice, false) }
            }
        }
        swapped + refilled
    }.sum() > 0

    private fun tryChange(board: List<MutableList<ScrimSlot>>, sessions: List<Int>, change: () -> Unit): Boolean {
        val before = board.map { it.toList() }
        val score = sessions.sumOf { fitOf(board, it) }
        change()
        if (sessions.sumOf { fitOf(board, it) } > score + MIN_GAIN) return true
        board.forEachIndexed { seat, row -> before[seat].forEachIndexed { session, slot -> row[session] = slot } }
        return false
    }

    private fun fitOf(board: List<List<ScrimSlot>>, session: Int): Double = pairsOf(board.map { it[session].champion }).sumOf { [first, second] ->
        if (first == second) CLASH else pairings.fit(first, second)
    }

    private fun scrimOf(slots: List<ScrimSlot>): Scrim {
        val practised = slots.filter { it.practice }.map { it.champion }.toSet()
        val anchor = pairsOf(slots.map { it.champion }).filter { [first, second] -> first in practised || second in practised }
            .maxBy { [first, second] -> pairings.gamesTogether(first, second) }
        return Scrim(slots, anchor)
    }

    private fun pairsOf(champions: List<Int>) = champions.flatMapIndexed { index, first -> champions.drop(index + 1).map { first to it } }

    private companion object {
        const val COMFORT_CHOICES = 8
        const val MAX_ROUNDS = 12
        const val MIN_GAIN = 1e-9
        const val CLASH = -100.0
    }
}
