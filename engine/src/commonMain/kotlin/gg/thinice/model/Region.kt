package gg.thinice.model

enum class Region(private vararg val prefixes: String) {
    CHINA("LPL", "Demacia"),
    KOREA("LCK", "KeSPA"),
    EMEA("LEC"),
    NORTH_AMERICA("LCS", "LTA North"),
    BRAZIL("LTA South", "CBLOL"),
    PACIFIC("LCP");

    companion object {
        fun ofEvent(name: String): Region? = entries.firstOrNull { region -> region.prefixes.any(name::startsWith) }
    }
}
