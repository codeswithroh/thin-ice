package gg.thinice.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.JsonTransformingSerializer

private object NameList : JsonTransformingSerializer<List<String>>(ListSerializer(String.serializer())) {
    override fun transformDeserialize(element: JsonElement): JsonElement =
        if (element is JsonPrimitive) JsonArray(element.content.split(',').map(::JsonPrimitive)) else element
}

@Serializable
class GameRecord(
    @SerialName("MatchId") val match: String,
    @SerialName("Tournament") val tournament: String,
    @SerialName("DateTime UTC") val playedAt: String,
    @SerialName("Team1") val team1: String,
    @SerialName("Team2") val team2: String,
    @SerialName("WinTeam") val winner: String? = null,
    @Serializable(NameList::class) @SerialName("Team1Picks") val picks1: List<String> = emptyList(),
    @Serializable(NameList::class) @SerialName("Team2Picks") val picks2: List<String> = emptyList(),
    @Serializable(NameList::class) @SerialName("Team1Bans") val bans1: List<String> = emptyList(),
    @Serializable(NameList::class) @SerialName("Team2Bans") val bans2: List<String> = emptyList(),
    @Serializable(NameList::class) @SerialName("Team1Players") val players1: List<String> = emptyList(),
    @Serializable(NameList::class) @SerialName("Team2Players") val players2: List<String> = emptyList(),
    @SerialName("N GameInMatch") val number: Int,
    @SerialName("BestOf") val bestOf: Int,
) {
    val isComplete: Boolean
        get() = (winner == team1 || winner == team2) && listOf(picks1, picks2, players1, players2).all { five -> five.count(String::isNotBlank) == ROLES }
}

@Serializable
class FixtureRecord(
    @SerialName("Tournament") val tournament: String,
    @SerialName("DateTime UTC") val startsAt: String,
    @SerialName("Team1") val team1: String,
    @SerialName("Team2") val team2: String,
    @SerialName("BestOf") val bestOf: Int,
)

@Serializable
class SeasonRecord(
    val asOf: String,
    val rosters: Map<String, List<String>>,
    val renames: Map<String, String>,
    val fixtures: List<FixtureRecord>,
)

private val APOSTROPHES = Regex("&#0?39;")

val RecordJson = Json {
    ignoreUnknownKeys = true
    isLenient = true
    coerceInputValues = true
}

inline fun <reified Record> readRecords(text: String): Record = RecordJson.decodeFromString(plainNames(text))

fun plainNames(text: String): String = text.replace(APOSTROPHES, "'").replace("&amp;", "&")
