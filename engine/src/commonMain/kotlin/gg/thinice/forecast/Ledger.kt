package gg.thinice.forecast

import gg.thinice.model.Catalog
import gg.thinice.model.Game
import gg.thinice.model.MISSING
import gg.thinice.model.PriorGames
import gg.thinice.model.ROLES
import gg.thinice.model.Region
import gg.thinice.model.Series
import kotlin.math.pow

class Appearance(val day: Double, val champion: Int, val role: Int)

class Ledger(private val championCount: Int, private val eventRegions: List<Region?> = emptyList()) {
    private val appearances = mutableMapOf<Int, MutableList<Appearance>>()
    private val experience = mutableMapOf<Int, IntArray>()
    private val homes = mutableMapOf<Int, Region>()
    private val roleMeta = roleCounts(META_HALF_LIFE)
    private val regionMeta = Region.entries.associateWith { roleCounts(REGION_HALF_LIFE) }
    private val banMeta = DecayedCounts(championCount, BAN_HALF_LIFE)
    private val teamBans = mutableMapOf<Int, DecayedCounts>()
    val pairings = Pairings(championCount)
    private val ratings = mutableMapOf<Int, Double>()

    constructor(catalog: Catalog) : this(catalog.champions.size, catalog.events.map(Region::ofEvent))

    fun experienceOf(player: Int): IntArray = experience[player]?.copyOf() ?: IntArray(championCount)

    fun appearancesOf(player: Int): List<Appearance> = appearances[player].orEmpty()

    fun ratingOf(team: Int): Double = ratings[team] ?: STARTING_RATING

    fun affinityOf(player: Int, role: Int, day: Double): Affinity {
        val meta = roleMeta[role].shares()
        val home = homes[player]?.let { regionMeta.getValue(it)[role].shares() } ?: meta
        val affinity = Affinity(championCount)
        repeat(championCount) {
            affinity.worldwide[it] = META_WEIGHT * meta[it]
            affinity.region[it] = REGION_WEIGHT * home[it]
        }
        appearancesOf(player).filter { it.role == role }.forEach {
            val age = day - it.day
            affinity.recent[it.champion] += halved(age, FORM_HALF_LIFE)
            affinity.habit[it.champion] += HABIT_WEIGHT * halved(age, HABIT_HALF_LIFE)
        }
        return affinity
    }

    fun appealOf(role: Int): DoubleArray = roleMeta[role].relativeToTop()

    fun bansOf(team: Int): DoubleArray {
        val meta = banMeta.shares()
        val own = teamBans[team]?.shares() ?: return meta
        return DoubleArray(championCount) { (meta[it] + own[it]) / 2 }
    }

    fun recordPrior(prior: PriorGames) {
        appearances.getOrPut(prior.player) { mutableListOf() } += List(prior.games) { Appearance(prior.lastDay, prior.champion, prior.role) }
        experience.getOrPut(prior.player) { IntArray(championCount) }[prior.champion] += prior.games
    }

    fun record(series: Series) {
        series.games.forEach(::recordRating)
        val region = eventRegions.getOrNull(series.event)
        series.games.forEach { recordDraft(it, series.day, region) }
    }

    fun recordRating(game: Game) {
        val [first, second] = game.lineups.map { it.team }
        val expected = winChance(first, second)
        val shift = RATING_STEP * ((if (game.winner == first) 1.0 else 0.0) - expected)
        ratings[first] = ratingOf(first) + shift
        ratings[second] = ratingOf(second) - shift
    }

    fun recordDraft(game: Game, day: Double, region: Region? = null) {
        game.lineups.forEach { lineup ->
            pairings.record(lineup)
            lineup.players.forEachIndexed { role, player ->
                val champion = lineup.picks[role]
                appearances.getOrPut(player) { mutableListOf() } += Appearance(day, champion, role)
                experience.getOrPut(player) { IntArray(championCount) }[champion]++
                roleMeta[role].add(champion, day)
                region?.let {
                    regionMeta.getValue(it)[role].add(champion, day)
                    homes[player] = it
                }
            }
            val own = teamBans.getOrPut(lineup.team) { DecayedCounts(championCount, BAN_HALF_LIFE) }
            lineup.bans.filter { it != MISSING }.forEach {
                own.add(it, day)
                banMeta.add(it, day)
            }
        }
    }

    fun winChance(team: Int, opponent: Int): Double = 1 / (1 + 10.0.pow((ratingOf(opponent) - ratingOf(team)) / RATING_SCALE))

    private fun roleCounts(halfLife: Double) = List(ROLES) { DecayedCounts(championCount, halfLife) }

    companion object {
        const val RATING_SCALE = 400.0
        private const val STARTING_RATING = 1500.0
        private const val RATING_STEP = 24.0
        private const val META_HALF_LIFE = 10.0
        private const val META_WEIGHT = 26.0
        private const val REGION_HALF_LIFE = 30.0
        private const val REGION_WEIGHT = 6.0
        private const val FORM_HALF_LIFE = 14.0
        private const val HABIT_HALF_LIFE = 180.0
        private const val HABIT_WEIGHT = 0.04
        private const val BAN_HALF_LIFE = 30.0
    }
}
