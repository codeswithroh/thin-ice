package gg.thinice.model

object ArchiveFormat {
    private const val NAMES = '|'
    private const val FIELDS = ','
    private const val HOURS_PER_DAY = 24.0

    fun write(archive: Archive): String = buildString {
        with(archive.catalog) {
            listOf(champions, players, teams, events).forEach { appendLine(it.joinToString(NAMES.toString())) }
        }
        archive.series.forEach { series ->
            appendLine(listOf("S", (series.day * HOURS_PER_DAY).toInt(), series.event, series.bestOf).joinToString(FIELDS.toString()))
            series.games.forEach { appendLine(writeGame(it)) }
        }
    }

    fun read(text: String): Archive {
        val lines = text.lineSequence().filter { it.isNotEmpty() }.toList()
        val [champions, players, teams, events] = lines.take(4).map { it.split(NAMES) }
        return Archive(Catalog(champions, players, teams, events), readSeries(lines.drop(4)))
    }

    private fun writeGame(game: Game): String {
        val sides = game.lineups.flatMap { lineup ->
            buildList {
                add(lineup.team)
                addAll(lineup.players)
                addAll(lineup.picks)
                addAll(lineup.bans)
            }
        }
        return (listOf("G", game.winner) + sides).joinToString(FIELDS.toString())
    }

    private fun readSeries(lines: List<String>): List<Series> {
        val result = mutableListOf<Series>()
        var games = mutableListOf<Game>()
        lines.forEach { line ->
            val fields = line.split(FIELDS)
            if (fields[0] == "S") {
                games = mutableListOf()
                result += Series(result.size, fields[1].toInt() / HOURS_PER_DAY, fields[2].toInt(), fields[3].toInt(), games)
            } else {
                games += readGame(fields)
            }
        }
        return result
    }

    private fun readGame(fields: List<String>): Game {
        val numbers = fields.drop(2).map(String::toInt)
        val lineups = numbers.chunked(1 + ROLES * 3).map { side ->
            val [players, picks, bans] = side.drop(1).chunked(ROLES)
            Lineup(side[0], players, picks, bans)
        }
        return Game(lineups, fields[1].toInt())
    }
}
