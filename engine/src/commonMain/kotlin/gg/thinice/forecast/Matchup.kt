package gg.thinice.forecast

import gg.thinice.model.ROLES

const val THIN_BELOW = 5
const val LATE_FROM = 2
val ROSTER_A = 0 until ROLES
val ROSTER_B = ROLES until ROLES * 2

class Seat(
    val player: Int,
    val role: Int,
    val pool: DoubleArray,
    val experience: IntArray,
    private val appeal: DoubleArray,
) {
    val isThin = BooleanArray(pool.size) { experience[it] < THIN_BELOW }
    val support: IntArray = pool.indices.filter { pool[it] > 0 }.toIntArray()

    fun practise(champion: Int, games: Int): Seat = copy(
        pool = pool.copyOf().also { it[champion] += games * appeal[champion] },
        experience = experience.copyOf().also { it[champion] += games },
    )

    fun without(champion: Int): Seat = copy(pool = pool.copyOf().also { it[champion] = 0.0 })

    private fun copy(pool: DoubleArray, experience: IntArray = this.experience) = Seat(player, role, pool, experience, appeal)
}

class Side(val team: Int, val seats: List<Seat>, val bans: DoubleArray)

class Matchup(val sides: List<Side>, val gameWinChance: Double) {
    val seats: List<Seat> = sides.flatMap { it.seats }
    val championCount: Int = seats.first().pool.size

    fun reach(bestOf: Int): DoubleArray {
        val target = bestOf / 2 + 1
        var states = mapOf((0 to 0) to 1.0)
        return DoubleArray(bestOf) {
            val alive = states.values.sum()
            states = states.flatMap { (score, chance) ->
                listOf(
                    (score.first + 1 to score.second) to chance * gameWinChance,
                    (score.first to score.second + 1) to chance * (1 - gameWinChance),
                )
            }.filter { (score, _) -> maxOf(score.first, score.second) < target }
                .groupBy({ it.first }, { it.second })
                .mapValues { it.value.sum() }
            alive
        }
    }

    companion object {
        fun of(ledger: Ledger, day: Double, teams: List<Int>, players: List<List<Int>>): Matchup {
            val sides = teams.zip(players) { team, five ->
                val seats = five.mapIndexed { role, player ->
                    Seat(player, role, ledger.poolOf(player, role, day), ledger.experienceOf(player), ledger.appealOf(role))
                }
                Side(team, seats, ledger.bansOf(team))
            }
            return Matchup(sides, ledger.winChance(teams[0], teams[1]))
        }
    }
}
