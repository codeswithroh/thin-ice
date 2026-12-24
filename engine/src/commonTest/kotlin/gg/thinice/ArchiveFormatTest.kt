package gg.thinice

import gg.thinice.model.ArchiveFormat
import kotlin.test.Test
import kotlin.test.assertEquals

class ArchiveFormatTest {
    @Test
    fun survivesARoundTrip() {
        val text = ArchiveFormat.write(archive())
        assertEquals(text, ArchiveFormat.write(ArchiveFormat.read(text)))
    }

    @Test
    fun keepsRolesAndWinners() {
        val game = ArchiveFormat.read(ArchiveFormat.write(archive())).series[3].games[2]
        assertEquals(listOf(20, 21, 22, 23, 24), game.lineupOf(0).picks)
        assertEquals(0, game.winner)
    }
}
