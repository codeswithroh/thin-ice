package gg.thinice.forecast

import gg.thinice.model.Game
import gg.thinice.model.MISSING
import gg.thinice.model.ROLES
import gg.thinice.model.Series
import kotlin.math.pow

class Appearance(val day: Double, val champion: Int, val role: Int)

class Ledger(private val championCount: Int) {
    private val appearances = mutableMapOf<Int, MutableList<Appearance>>()
    private val experience = mutableMapOf<Int, IntArray>()
    private val roleMeta = List(ROLES) { DoubleArray(championCount) }
    private val banMeta = DoubleArray(championCount)
    private val teamBans = mutableMapOf<Int, DoubleArray>()
    private val ratings = mutableMapOf<Int, Double>()

    fun experienceOf(player: Int): IntArray = experience[player]?.copyOf() ?: IntArray(championCount)

    fun appearancesOf(player: Int): List<Appearance> = appearances[player].orEmpty()

    fun ratingOf(team: Int): Double = ratings[team] ?: STARTING_RATING

    fun poolOf(player: Int, role: Int, day: Double): DoubleArray {
        val pool = shares(roleMeta[role]).also { meta -> meta.indices.forEach { meta[it] *= META_WEIGHT } }
        appearancesOf(player).filter { it.role == role }.forEach { pool[it.champion] += halved(day - it.day, PLAYER_HALF_LIFE) }
        return pool
    }

    fun appealOf(role: Int): DoubleArray {
        val top = roleMeta[role].max().takeIf { it > 0 } ?: 1.0
        return DoubleArray(championCount) { roleMeta[role][it] / top }
    }

    fun bansOf(team: Int): DoubleArray {
        val meta = shares(banMeta)
        val own = teamBans[team]?.let(::shares) ?: return meta
        return DoubleArray(championCount) { (meta[it] + own[it]) / 2 }
    }

    fun record(series: Series) {
        series.games.forEach(::recordRating)
        series.games.forEach { recordDraft(it, series.day) }
    }

    fun recordRating(game: Game) {
        val [first, second] = game.lineups.map { it.team }
        val expected = winChance(first, second)
        val shift = RATING_STEP * ((if (game.winner == first) 1.0 else 0.0) - expected)
        ratings[first] = ratingOf(first) + shift
        ratings[second] = ratingOf(second) - shift
    }

    fun recordDraft(game: Game, day: Double) {
        val weight = 1 / halved(day - EPOCH, META_HALF_LIFE)
        game.lineups.forEach { lineup ->
            lineup.players.forEachIndexed { role, player ->
                val champion = lineup.picks[role]
                appearances.getOrPut(player) { mutableListOf() } += Appearance(day, champion, role)
                experience.getOrPut(player) { IntArray(championCount) }[champion]++
                roleMeta[role][champion] += weight
            }
            val own = teamBans.getOrPut(lineup.team) { DoubleArray(championCount) }
            lineup.bans.filter { it != MISSING }.forEach {
                own[it] += weight
                banMeta[it] += weight
            }
        }
    }

    fun winChance(team: Int, opponent: Int): Double = 1 / (1 + 10.0.pow((ratingOf(opponent) - ratingOf(team)) / RATING_SCALE))

    private fun shares(weights: DoubleArray): DoubleArray {
        val total = weights.sum().takeIf { it > 0 } ?: 1.0
        return DoubleArray(weights.size) { weights[it] / total }
    }

    private fun halved(days: Double, halfLife: Double) = 0.5.pow(days / halfLife)

    companion object {
        const val RATING_SCALE = 400.0
        private const val STARTING_RATING = 1500.0
        private const val RATING_STEP = 24.0
        private const val PLAYER_HALF_LIFE = 120.0
        private const val META_HALF_LIFE = 30.0
        private const val META_WEIGHT = 15.0
        private const val EPOCH = 20000.0
    }
}
