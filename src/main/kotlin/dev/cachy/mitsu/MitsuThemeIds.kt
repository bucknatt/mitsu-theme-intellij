package dev.cachy.mitsu

/** Theme provider ids from [plugin.xml] — keys in LafManager's per-theme font cache. */
object MitsuThemeIds {
    const val MINIMAL = "a7f3c201-4b5e-4d8a-9f12-000000000001"
    const val CONCERT = "a7f3c201-4b5e-4d8a-9f12-000000000002"
    const val NIGHT_NEON = "a7f3c201-4b5e-4d8a-9f12-000000000003"
    const val SNOW_MIKU = "a7f3c201-4b5e-4d8a-9f12-000000000004"

    val PROVIDER_IDS = listOf(MINIMAL, CONCERT, NIGHT_NEON, SNOW_MIKU)

    fun isMitsuThemeName(name: String): Boolean = name.startsWith("Mitsu ")

    fun modeNameFromLafName(name: String): String? =
        if (isMitsuThemeName(name)) name.removePrefix("Mitsu ") else null
}
