package dev.cachy.mitsu

/** Original custom motifs for UI decoration only (not official Crypton art). */
object AsciiArt {
    enum class Preset(val label: String) {
        OFF("Off"),
        MINIMAL("Minimal"),
        PANEL("Panel"),
        NOTES("Notes"),
        STAGE("Stage"),
        WAVES("Waves"),
        SPARKLE("Sparkle"),
        RIBBON("Ribbon"),
        MIKU("Miku"),
    }

    private val presets = mapOf(
        Preset.MINIMAL to """
            |     *       
            |   /   \      
            |  ( @ @ )    
            |   \ ~ /    
            |  ~~| |~~   
            | welcome to wonderland 
        """.trimMargin(),
        Preset.PANEL to """
            |   twin tail   .^.    * miku miku *
            |     /   \
            |  ~ /~~~~~\ ~
            |   ( o   o )   cyan + pink sparks
            |    \~~~~~/    
            |  ~/       \~  
            | ~~~~~~~~~~~~~~~~~~~~~~~~~~~~
            | track your goals - let ideas sing!
        """.trimMargin(),
        Preset.NOTES to """
            |   |'|   |'|   |' |
            |   | |___| |___|  |
            |    \  *   *   * /
            |     \____~____~/   ~your melody~
            |        |   |
            |        ~~~ ~~~
        """.trimMargin(),
        Preset.STAGE to """
            |        ..--- .---..
            |       /  o     o   \
            |       |      ^      |   your song
            |       |____ / \ ____|
            |        \  lights   /
            |         \_________/
            |          ~ sing on ~
        """.trimMargin(),
        Preset.WAVES to """
            | ~^~^~^~^~^~^~^~^~^~^~^~
            | ^  /\  /\  /\  /\  /\  ^
            |^ ~(__)(__)(__)(__)(__)~ ^
            | ^  ~  endless melody  ~ ^
            |  ~^~^~^~^~^~^~^~^~^~^~^~
        """.trimMargin(),
        Preset.SPARKLE to """
            |    *   \ | /   *
            |     \   \|/   /
            |   *--- ( o_o ) ---*
            |     /   /|\   \
            |    *   / | \   *
            |    ~ glow and go ~
        """.trimMargin(),
        Preset.RIBBON to """
            |    .--.       .--.
            |   /    \     /    \
            |  (   ^@^ --- ^@^   )
            |   \  / \   / \ /  /
            |    ~~/   ~^~   \~~
            |     ~ tie is my bow ~
        """.trimMargin(),
        Preset.MIKU to """
            |  (*^~^*)  sparkling mode
            |    /|\
            |  ~ melody in every line ~
        """.trimMargin(),
    )

    fun normalize(presetId: String): Preset {
        if (presetId == "portrait") return Preset.PANEL
        return Preset.entries.find { it.name.equals(presetId, ignoreCase = true) }
            ?: Preset.entries.find { it.label.equals(presetId, ignoreCase = true) }
            ?: Preset.MINIMAL
    }

    fun textFor(preset: Preset): String? = if (preset == Preset.OFF) null else presets[preset]

    fun textForId(presetId: String): String? = textFor(normalize(presetId))
}
