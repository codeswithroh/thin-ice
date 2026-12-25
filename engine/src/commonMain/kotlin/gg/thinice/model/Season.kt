package gg.thinice.model

class Fixture(val day: Double, val event: Int, val bestOf: Int, val teams: List<Int>)

class PriorGames(val player: Int, val role: Int, val champion: Int, val games: Int, val lastDay: Double)

class Season(
    val asOf: Double,
    val firstSeries: Int,
    val rosters: Map<Int, List<Int>>,
    val fixtures: List<Fixture>,
    val priors: List<PriorGames>,
    val own: List<OwnTeam> = emptyList(),
)
