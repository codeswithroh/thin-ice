package gg.thinice.forecast

import gg.thinice.model.MISSING
import gg.thinice.model.ROLES
import gg.thinice.model.SEATS
import kotlin.random.Random

const val MAX_GAMES = 5

private val DRAFT_ORDER = (0 until ROLES).flatMap { listOf(it, it + ROLES) }

class Outlook(val thin: DoubleArray, val picks: List<DoubleArray>, val open: List<DoubleArray>)

class Route(private val seat: Seat, private val later: Seat = seat, val changesIn: Int = LATE_FROM, val opening: Int? = null) {
    fun seatIn(game: Int): Seat = if (game >= changesIn) later else seat
}

class Simulation(private val matchup: Matchup, private val runs: Int, seed: Int) {
    private val champions = matchup.championCount
    private val upcoming = matchup.score.played until MAX_GAMES
    private val random = Random(seed)
    private val picks = IntArray(runs * MAX_GAMES * SEATS)
    private val bans = IntArray(runs * MAX_GAMES * SEATS)
    private val rolls = DoubleArray(runs * MAX_GAMES * SEATS) { random.nextDouble() }

    init {
        val blocked = BooleanArray(champions)
        val spent = BooleanArray(champions)
        repeat(runs) { run ->
            spent.fill(false)
            for (game in upcoming) {
                spent.copyInto(blocked)
                draftGame(slot(run, game), blocked, spent)
            }
        }
    }

    fun outlook(seatIndex: Int, seat: Seat = matchup.seats[seatIndex]): Outlook {
        val shares = List(MAX_GAMES) { DoubleArray(champions) }
        val open = List(MAX_GAMES) { DoubleArray(champions) }
        val thin = walk(seatIndex, Route(seat)) { game, champion, chance ->
            shares[game][champion] += chance / runs
            open[game][champion] += 1.0 / runs
        }
        return Outlook(thin, shares, open)
    }

    fun picksIn(game: Int): List<Int> = picks.slice(slot(0, game) until slot(0, game + 1))

    fun thinByGame(seatIndex: Int, route: Route): DoubleArray = walk(seatIndex, route, null)

    private fun walk(seatIndex: Int, route: Route, onChance: ((Int, Int, Double) -> Unit)?): DoubleArray {
        val thin = DoubleArray(MAX_GAMES)
        val spentIn = IntArray(champions) { MISSING }
        val bannedIn = IntArray(champions) { MISSING }
        repeat(runs) { run ->
            for (game in upcoming) {
                val active = route.seatIn(game)
                val start = slot(run, game)
                repeat(SEATS) { index ->
                    if (index != seatIndex) mark(picks[start + index], spentIn, run)
                    mark(bans[start + index], bannedIn, start)
                }
                var open = 0.0
                var thinOpen = 0.0
                for (champion in active.support) {
                    if (spentIn[champion] == run || bannedIn[champion] == start) continue
                    open += active.pool[champion]
                    if (active.isThin[champion]) thinOpen += active.pool[champion]
                }
                if (open > 0) {
                    thin[game] += thinOpen / open / runs
                    var remaining = rolls[start + seatIndex] * open
                    var chosen = MISSING
                    for (champion in active.support) {
                        if (spentIn[champion] == run || bannedIn[champion] == start) continue
                        if (remaining >= 0) chosen = champion
                        remaining -= active.pool[champion]
                        if (onChance != null) onChance(game, champion, active.pool[champion] / open) else if (remaining < 0) break
                    }
                    mark(if (game == route.changesIn - 1) route.opening ?: chosen else chosen, spentIn, run)
                }
            }
        }
        return thin
    }

    private fun mark(champion: Int, marks: IntArray, value: Int) {
        if (champion != MISSING) marks[champion] = value
    }

    private fun draftGame(start: Int, blocked: BooleanArray, spent: BooleanArray) {
        repeat(SEATS) { index ->
            val weights = matchup.sides[index / ROLES].bans
            bans[start + index] = take(weights, blocked, random.nextDouble())
        }
        DRAFT_ORDER.forEach { index ->
            val champion = take(matchup.seats[index].pool, blocked, rolls[start + index])
            picks[start + index] = champion
            if (champion != MISSING) spent[champion] = true
        }
    }

    private fun take(weights: DoubleArray, blocked: BooleanArray, roll: Double): Int {
        val open = openWeight(weights, blocked)
        if (open <= 0) return MISSING
        return draw(weights, blocked, open, roll).also { blocked[it] = true }
    }

    private fun openWeight(weights: DoubleArray, blocked: BooleanArray): Double {
        var total = 0.0
        for (champion in weights.indices) if (!blocked[champion]) total += weights[champion]
        return total
    }

    private fun draw(weights: DoubleArray, blocked: BooleanArray, open: Double, roll: Double): Int {
        var remaining = roll * open
        var last = 0
        for (champion in weights.indices) {
            if (blocked[champion] || weights[champion] == 0.0) continue
            last = champion
            remaining -= weights[champion]
            if (remaining < 0) break
        }
        return last
    }

    private fun slot(run: Int, game: Int) = (run * MAX_GAMES + game) * SEATS
}
