package gg.thinice.tools

import gg.thinice.model.Archive
import gg.thinice.model.ArchiveFormat
import gg.thinice.model.GameRecord
import gg.thinice.model.Packer
import gg.thinice.model.readRecords
import java.io.File

fun main() {
    val packer = Packer()
    val series = packer.packSeries(readRecords<List<GameRecord>>(File("data/raw/games.json").readText()))
    val archive = Archive(packer.catalog, series)
    File("data/archive.txt").writeText(ArchiveFormat.write(archive))
    println("Packed ${series.sumOf { it.games.size }} games in ${series.size} series, ${archive.catalog.champions.size} champions")
}
