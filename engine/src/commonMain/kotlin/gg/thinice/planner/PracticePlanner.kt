package gg.thinice.planner

import gg.thinice.forecast.Outlook
import gg.thinice.forecast.Route
import gg.thinice.forecast.Seat
import gg.thinice.forecast.THIN_BELOW

const val SCRIM_GAMES = 5

class PracticeChoice(
    val seat: Int,
    val champion: Int,
    val lateChance: Double,
    val before: Double,
    val after: Double,
    val thinBefore: DoubleArray,
    val thinAfter: DoubleArray,
) {
    val saved: Double get() = before - after
}

class PracticePlanner(private val exposure: Exposure, private val seats: IntRange) {
    val options: Map<Int, List<PracticeChoice>> = seats.associateWith { optionsFor(it, exposure.seat(it), exposure.outlook(it)) }

    fun plan(blocks: Int): List<PracticeChoice> {
        val current = seats.associateWith(exposure::seat).toMutableMap()
        val options = options.toMutableMap()
        return buildList {
            repeat(blocks) {
                val best = options.values.flatten().maxByOrNull { it.saved }?.takeIf { it.saved > MIN_SAVED } ?: return@buildList
                add(best)
                val seat = current.getValue(best.seat).practise(best.champion, SCRIM_GAMES)
                current[best.seat] = seat
                options[best.seat] = optionsFor(best.seat, seat, exposure.outlook(best.seat, seat))
            }
        }
    }

    private fun optionsFor(index: Int, seat: Seat, outlook: Outlook): List<PracticeChoice> {
        val before = exposure.lateThin(outlook)
        return seat.pool.indices.asSequence()
            .filter { seat.isThin[it] && seat.pool[it] > 0 }
            .sortedByDescending { exposure.lateChance(outlook, it) }
            .take(CANDIDATES)
            .map { champion ->
                val practised = exposure.thinByGame(index, Route(seat.practise(champion, SCRIM_GAMES)))
                PracticeChoice(index, champion, exposure.lateChance(outlook, champion), before, exposure.lateSum(practised), outlook.thin, practised)
            }
            .sortedByDescending { it.saved }
            .toList()
    }

    fun skips(index: Int, recent: Map<Int, Int>): List<PracticeSkip> {
        val seat = exposure.seat(index)
        val outlook = exposure.outlook(index)
        return recent.keys.mapNotNull { champion ->
            val chance = exposure.lateChance(outlook, champion)
            when {
                seat.experience[champion] >= SETTLED -> PracticeSkip(index, champion, SkipReason.SETTLED, seat.experience[champion], chance)
                seat.experience[champion] < THIN_BELOW && chance < RARE -> PracticeSkip(index, champion, SkipReason.RARELY_NEEDED, seat.experience[champion], chance)
                else -> null
            }
        }.sortedByDescending { recent.getValue(it.champion) }
    }

    private companion object {
        const val CANDIDATES = 10
        const val MIN_SAVED = 0.001
        const val SETTLED = 15
        const val RARE = 0.02
    }
}

enum class SkipReason { SETTLED, RARELY_NEEDED }

class PracticeSkip(val seat: Int, val champion: Int, val reason: SkipReason, val experience: Int, val lateChance: Double)
