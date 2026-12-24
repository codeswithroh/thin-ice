package gg.thinice.model

private const val DAYS_PER_ERA = 146_097
private const val DAYS_TO_1970 = 719_468
private const val SECONDS_PER_DAY = 86_400.0

fun dayOf(timestamp: String): Double {
    val fields = timestamp.split('-', ' ', ':').map(String::toInt)
    val [year, month, date] = fields
    val [hour, minute, second] = fields.drop(3) + listOf(0, 0, 0)
    return epochDay(year, month, date) + (hour * 3600 + minute * 60 + second) / SECONDS_PER_DAY
}

private fun epochDay(year: Int, month: Int, date: Int): Int {
    val shifted = if (month <= 2) year - 1 else year
    val era = shifted / 400
    val yearOfEra = shifted % 400
    val dayOfYear = (153 * (month + if (month > 2) -3 else 9) + 2) / 5 + date - 1
    return era * DAYS_PER_ERA + yearOfEra * 365 + yearOfEra / 4 - yearOfEra / 100 + dayOfYear - DAYS_TO_1970
}
