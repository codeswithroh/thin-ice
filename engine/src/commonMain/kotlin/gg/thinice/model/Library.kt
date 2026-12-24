package gg.thinice.model

class Library(private val base: Archive, private val record: SeasonRecord, private val secondDivision: String) {
    lateinit var season: Season
        private set
    lateinit var archive: Archive
        private set

    init {
        update(emptyList(), record.fixtures)
    }

    fun update(games: List<GameRecord>, fixtures: List<FixtureRecord>) {
        val packer = Packer(base.catalog, record.renames)
        val rosters = record.rosters.entries.associate { [team, five] -> packer.teamOf(team) to five.map(packer::playerOf) }
        season = Season(
            asOf = dayOf(record.asOf),
            firstSeries = base.series.size,
            rosters = rosters,
            fixtures = packer.packFixtures(fixtures),
            priors = priorsOf(packer, rosters),
        )
        val recordedUntil = base.series.last().day + LONGEST_SERIES
        val added = packer.packSeries(games.filter { dayOf(it.playedAt) > recordedUntil }, base.series.size)
        archive = Archive(packer.catalog, base.series + added)
    }

    private fun priorsOf(packer: Packer, rosters: Map<Int, List<Int>>): List<PriorGames> {
        val roles = rosters.values.flatMap { five -> five.withIndex().map { [role, player] -> player to role } }.toMap()
        val champions = base.catalog.champions.withIndex().associate { [index, champion] -> champion to index }
        return secondDivision.lineSequence().filter(String::isNotBlank).flatMap { line ->
            val [name, record] = line.split('|')
            val player = packer.playerOf(name)
            record.split(',').mapNotNull { entry ->
                val [champion, games, played] = PRIOR.matchEntire(entry)!!.destructured.toList()
                val role = roles[player]
                val known = champions[champion]
                if (role == null || known == null) null else PriorGames(player, role, known, games.toInt(), dayOf("20$played"))
            }
        }.toList()
    }

    private companion object {
        const val LONGEST_SERIES = 0.5
        val PRIOR = Regex("(.+) (\\d+) (\\S+)")
    }
}
