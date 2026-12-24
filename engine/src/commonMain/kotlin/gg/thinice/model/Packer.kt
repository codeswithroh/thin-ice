package gg.thinice.model

private class NameIndex(known: List<String>, private val renames: Map<String, String> = emptyMap()) {
    val names = known.toMutableList()
    private val ids = known.withIndex().associateTo(mutableMapOf()) { [index, name] -> name.lowercase() to index }

    fun idOf(name: String): Int {
        val original = renames[name] ?: name
        return ids.getOrPut(original.lowercase()) { names.size.also { names += original } }
    }
}

class Packer(known: Catalog = Catalog.EMPTY, renames: Map<String, String> = emptyMap()) {
    private val champions = NameIndex(known.champions)
    private val players = NameIndex(known.players, renames)
    private val teams = NameIndex(known.teams, renames)
    private val events = NameIndex(known.events)

    val catalog: Catalog get() = Catalog(champions.names.toList(), players.names.toList(), teams.names.toList(), events.names.toList())

    fun packSeries(records: List<GameRecord>, firstIndex: Int = 0): List<Series> = records.filter { it.isComplete }.groupBy { it.match }.values
        .map { it.sortedBy(GameRecord::number) }
        .sortedBy { it.first().playedAt }
        .mapIndexed { offset, games -> packSeries(firstIndex + offset, games) }

    fun teamOf(name: String): Int = teams.idOf(name)

    fun playerOf(name: String): Int = players.idOf(name)

    fun packFixtures(records: List<FixtureRecord>): List<Fixture> = records.map {
        Fixture(dayOf(it.startsAt), events.idOf(it.tournament), it.bestOf, listOf(teams.idOf(it.team1), teams.idOf(it.team2)))
    }

    private fun packSeries(index: Int, games: List<GameRecord>): Series = with(games.first()) {
        Series(index, dayOf(playedAt), events.idOf(tournament), bestOf, games.map(::packGame))
    }

    private fun packGame(record: GameRecord): Game = with(record) {
        Game(
            lineups = listOf(lineup(team1, players1, picks1, bans1), lineup(team2, players2, picks2, bans2)),
            winner = teams.idOf(winner!!),
        )
    }

    private fun lineup(team: String, five: List<String>, picks: List<String>, bans: List<String>) = Lineup(
        team = teams.idOf(team),
        players = five.map(players::idOf),
        picks = picks.map(champions::idOf),
        bans = List(ROLES) { bans.getOrNull(it)?.takeIf(::isChampion)?.let(champions::idOf) ?: MISSING },
    )

    private fun isChampion(name: String) = name.isNotBlank() && name != "None" && name != "Missing Data"
}
