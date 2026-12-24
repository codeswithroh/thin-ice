package gg.thinice

import gg.thinice.model.ArchiveFormat
import gg.thinice.view.BriefRequest
import gg.thinice.view.Briefing
import gg.thinice.view.directoryOf
import kotlinx.serialization.json.Json

@JsExport
class ThinIce(archiveText: String) {
    private val archive = ArchiveFormat.read(archiveText)
    private val briefing = Briefing(archive)

    fun directoryJson(): String = Json.encodeToString(directoryOf(archive))

    fun briefJson(requestJson: String): String = Json.encodeToString(briefing.brief(Json.decodeFromString<BriefRequest>(requestJson)))
}
