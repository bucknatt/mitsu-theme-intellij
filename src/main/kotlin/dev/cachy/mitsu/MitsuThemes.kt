package dev.cachy.mitsu

import com.intellij.ide.ui.LafManager

object MitsuThemes {
    fun currentModeName(): String? {
        val name = LafManager.getInstance().currentUIThemeLookAndFeel?.name ?: return null
        return if (name.startsWith("Mitsu ")) name.removePrefix("Mitsu ") else null
    }
}
