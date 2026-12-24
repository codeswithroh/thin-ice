package gg.thinice.forecast

import gg.thinice.model.ROLES

const val THIN_BELOW = 5
const val LATE_FROM = 2
private const val NEW_CHAMPION_TRUST = 0.48
private const val THIN_CHAMPION_TRUST = 0.64
val ROSTER_A = 0 until ROLES
val ROSTER_B = ROLES until ROLES * 2

private fun trustIn(games: Int): Double = when {
    games == 0 -> NEW_CHAMPION_TRUST
    games < THIN_BELOW -> THIN_CHAMPION_TRUST
    else -> 1.0
}

class Seat(
    val player: Int,
    val role: Int,
    private val affinity: DoubleArray,
    val experience: IntArray,
    private val appeal: DoubleArray,
) {
    val pool = DoubleArray(affinity.size) { affinity[it] * trustIn(experience[it]) }
    val isThin = BooleanArray(pool.size) { experience[it] < THIN_BELOW }
    val support: IntArray = pool.indices.filter { pool[it] > 0 }.toIntArray()

    fun practise(champion: Int, games: Int): Seat = copy(
        affinity = affinity.copyOf().also { it[champion] += games * appeal[champion] },
        experience = experience.copyOf().also { it[champion] += games },
    )

    fun without(champion: Int): Seat = without(setOf(champion))

    fun without(champions: Set<Int>): Seat = copy(affinity = affinity.without(champions))

    private fun copy(affinity: DoubleArray, experience: IntArray = this.experience) = Seat(player, role, affinity, experience, appeal)
}

class Side(val team: Int, val seats: List<Seat>, val bans: DoubleArray) {
    fun without(champions: Set<Int>) = Side(team, seats.map { it.without(champions) }, bans.without(champions))
}

private fun DoubleArray.without(champions: Set<Int>) = copyOf().also { weights -> champions.forEach { weights[it] = 0.0 } }

class Score(val wins: Int = 0, val losses: Int = 0) {
    val played: Int get() = wins + losses
}

class Matchup(val sides: List<Side>, val gameWinChance: Double, val score: Score = Score()) {
    val seats: List<Seat> = sides.flatMap { it.seats }
    val championCount: Int = seats.first().pool.size

    fun reach(bestOf: Int): DoubleArray {
        val target = bestOf / 2 + 1
        var states = mapOf((score.wins to score.losses) to 1.0).filterKeys { [wins, losses] -> maxOf(wins, losses) < target }
        return DoubleArray(bestOf) { game ->
            if (game < score.played) return@DoubleArray 0.0
            val alive = states.values.sum()
            states = states.flatMap { [score, chance] ->
                listOf(
                    (score.first + 1 to score.second) to chance * gameWinChance,
                    (score.first to score.second + 1) to chance * (1 - gameWinChance),
                )
            }.filter { [score, _] -> maxOf(score.first, score.second) < target }
                .groupBy({ it.first }, { it.second })
                .mapValues { it.value.sum() }
            alive
        }
    }

    fun after(score: Score, spent: Set<Int>) = Matchup(sides.map { it.without(spent) }, gameWinChance, score)

    fun barring(champions: Set<Int>) = after(score, champions)

    companion object {
        fun of(ledger: Ledger, day: Double, teams: List<Int>, players: List<List<Int>>): Matchup {
            val sides = teams.zip(players) { team, five ->
                val seats = five.mapIndexed { role, player ->
                    Seat(player, role, ledger.affinityOf(player, role, day).total(), ledger.experienceOf(player), ledger.appealOf(role))
                }
                Side(team, seats, ledger.bansOf(team))
            }
            return Matchup(sides, ledger.winChance(teams[0], teams[1]))
        }
    }
}
