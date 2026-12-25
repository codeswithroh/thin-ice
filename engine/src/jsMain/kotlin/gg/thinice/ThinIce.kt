package gg.thinice

import gg.thinice.model.ArchiveFormat
import gg.thinice.model.FixtureRecord
import gg.thinice.model.GameRecord
import gg.thinice.model.Library
import gg.thinice.model.OwnTeam
import gg.thinice.model.readRecords
import gg.thinice.view.BriefRequest
import gg.thinice.view.Briefing
import gg.thinice.view.ChallengeRequest
import gg.thinice.view.directoryOf
import kotlinx.serialization.json.Json

@JsExport
class ThinIce(archiveText: String, seasonJson: String, secondDivision: String) {
    private val library = Library(ArchiveFormat.read(archiveText), readRecords(seasonJson), secondDivision)
    private var briefing = Briefing(library.archive, library.season)

    fun directoryJson(): String = Json.encodeToString(directoryOf(library.archive, library.season))

    fun briefJson(requestJson: String): String = Json.encodeToString(briefing.brief(requestOf(requestJson)))

    fun forecastJson(requestJson: String): String = Json.encodeToString(briefing.forecast(requestOf(requestJson)))

    fun challengeJson(requestJson: String): String = Json.encodeToString(briefing.challenge(Json.decodeFromString<ChallengeRequest>(requestJson)))

    fun update(gamesJson: String, fixturesJson: String) {
        library.update(readRecords<List<GameRecord>>(gamesJson), readRecords<List<FixtureRecord>>(fixturesJson))
        briefing = Briefing(library.archive, library.season)
    }

    fun field(teamsJson: String) {
        library.field(Json.decodeFromString<List<OwnTeam>>(teamsJson))
        briefing = Briefing(library.archive, library.season)
    }

    private fun requestOf(json: String) = Json.decodeFromString<BriefRequest>(json)
}
