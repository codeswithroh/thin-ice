package gg.thinice.model

import kotlinx.serialization.Serializable

@Serializable
class ChampionCount(val champion: Int, val games: Int)

@Serializable
class OwnPlayer(val name: String, val champions: List<ChampionCount>)

@Serializable
class OwnTeam(val id: Int, val name: String, val players: List<OwnPlayer>) {
    val roster: List<Int> get() = players.indices.map(::playerId)

    fun playerNames(): Map<Int, String> = roster.zip(players) { id, player -> id to player.name }.toMap()

    fun priorsOn(day: Double, championCount: Int): List<PriorGames> = players.flatMapIndexed { role, player ->
        player.champions.filter { it.champion in 0 until championCount && it.games > 0 }.map { PriorGames(playerId(role), role, it.champion, it.games, day) }
    }

    private fun playerId(role: Int) = id * ROLES + role
}
