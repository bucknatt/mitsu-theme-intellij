package dev.cachy.mitsu

import com.intellij.ide.ui.LafManager
import com.intellij.openapi.editor.colors.EditorColorsManager
import com.intellij.openapi.editor.colors.EditorColorsScheme

/** Aligns the global editor scheme with the active Mitsu UI theme. */
object MitsuEditorSchemes {
    private val themeToScheme = mapOf(
        "Mitsu MinimalMiku" to "Mitsu MinimalMiku",
        "Mitsu Concert" to "Mitsu Concert",
        "Mitsu NightNeon" to "Mitsu NightNeon",
        "Mitsu SnowMiku" to "Mitsu SnowMiku",
    )

    private const val DARCULA_SCHEME_NAME = "Darcula"

    fun applyForTheme(themeName: String) {
        val schemeName = themeToScheme[themeName] ?: return
        val manager = EditorColorsManager.getInstance()
        val target = manager.allSchemes.firstOrNull { it.name == schemeName } ?: return
        val current = manager.globalScheme
        if (isDarculaScheme(current)) {
            manager.setGlobalScheme(target)
            return
        }
        if (current.name != target.name) {
            manager.setGlobalScheme(target)
        }
    }

    fun syncEditorSchemeForActiveTheme() {
        val themeName = LafManager.getInstance().currentUIThemeLookAndFeel?.name ?: return
        if (!MitsuThemeIds.isMitsuThemeName(themeName)) return
        applyForTheme(themeName)
    }

    private fun isDarculaScheme(scheme: EditorColorsScheme): Boolean =
        scheme.name == DARCULA_SCHEME_NAME
}
