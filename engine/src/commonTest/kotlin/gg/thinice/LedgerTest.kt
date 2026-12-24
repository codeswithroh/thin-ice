package gg.thinice

import gg.thinice.forecast.Ledger
import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class LedgerTest {
    private fun ledger(count: Int = 12) = Ledger(CHAMPIONS).also { ledger -> archive(count).series.forEach(ledger::record) }

    @Test
    fun countsExperiencePerChampion() {
        assertEquals(12, ledger().experienceOf(2)[12])
        assertEquals(0, ledger().experienceOf(2)[13])
    }

    @Test
    fun recentGamesWeighMore() {
        val ledger = Ledger(CHAMPIONS)
        ledger.recordDraft(game(0, 0), 20000.0)
        ledger.recordDraft(game(1, 0), 20240.0)
        val pool = ledger.affinityOf(0, 0, 20240.0).total()
        assertTrue(pool[10] > pool[0])
    }

    @Test
    fun ratingsStayZeroSum() {
        val ledger = ledger()
        assertTrue(abs(ledger.ratingOf(0) + ledger.ratingOf(1) - 3000) < 1e-6)
    }

    @Test
    fun unknownPlayersFallBackToTheRoleMeta() {
        val pool = ledger().affinityOf(999, 1, 20100.0).total()
        assertTrue(pool.sum() > 0)
        assertEquals(0.0, pool[0])
    }
}
