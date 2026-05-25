package dev.cachy.mitsu

import com.intellij.ide.ui.LafManager
import com.intellij.ide.ui.UISettings
import com.intellij.openapi.diagnostic.logger
import java.util.HashMap

/**
 * Clears bad per-theme UI font entries LafManager caches for Mitsu themes, then re-seeds from
 * Darcula (built-in IDE fonts) and runs the normal Appearance font pipeline, no custom fonts.
 */
object MitsuLafFontCache {
    private val LOG = logger<MitsuLafFontCache>()
    private var applying = false

    /** Same keys LafManagerImpl stores in [storedDefaults] (platform built-in fonts only). */
    private val fontResourceKeys = arrayOf(
        "Button.font", "ToggleButton.font", "RadioButton.font",
        "CheckBox.font", "ColorChooser.font", "ComboBox.font", "Label.font",
        "List.font", "MenuBar.font", "MenuItem.font", "MenuItem.acceleratorFont",
        "RadioButtonMenuItem.font", "CheckBoxMenuItem.font", "Menu.font",
        "PopupMenu.font", "OptionPane.font", "Panel.font", "ProgressBar.font",
        "ScrollPane.font", "Viewport.font", "TabbedPane.font", "Table.font",
        "TableHeader.font", "TextField.font", "FormattedTextField.font", "Spinner.font",
        "PasswordField.font", "TextArea.font", "TextPane.font", "EditorPane.font",
        "TitledBorder.font", "ToolBar.font", "ToolTip.font", "Tree.font",
    )

    fun syncUiFontsForActiveTheme() {
        if (applying) return
        val lafManager = LafManager.getInstance()
        val theme = lafManager.currentUIThemeLookAndFeel ?: return
        if (!MitsuThemeIds.isMitsuThemeName(theme.name)) return

        val stored = storedDefaults(lafManager) ?: return

        applying = true
        try {
            clearMitsuCache(stored)
            seedFromBuiltInReference(lafManager, stored, theme.id)
            UISettings.getInstance().fireUISettingsChanged()
            lafManager.updateUI()
            MitsuEditorSchemes.syncEditorSchemeForActiveTheme()
        } finally {
            applying = false
        }
    }

    fun clearMitsuCache(stored: HashMap<String, HashMap<String, Any>>) {
        for (id in MitsuThemeIds.PROVIDER_IDS) {
            stored.remove(id)
        }
    }

    private fun seedFromBuiltInReference(
        lafManager: LafManager,
        stored: HashMap<String, HashMap<String, Any>>,
        mitsuThemeId: String,
    ) {
        val referenceId = lafManager.installedThemes.firstOrNull { it.name == "Darcula" }?.id
            ?: lafManager.defaultDarkLaf?.id
            ?: return
        val referenceFonts = stored[referenceId] ?: return

        val seeded = HashMap<String, Any>()
        for (key in fontResourceKeys) {
            referenceFonts[key]?.let { seeded[key] = it }
        }
        if (seeded.isNotEmpty()) {
            stored[mitsuThemeId] = seeded
        }
    }

    @Suppress("UNCHECKED_CAST")
    private fun storedDefaults(lafManager: LafManager): HashMap<String, HashMap<String, Any>>? {
        return try {
            val field = lafManager.javaClass.getDeclaredField("storedDefaults")
            field.isAccessible = true
            field.get(lafManager) as HashMap<String, HashMap<String, Any>>
        } catch (e: Exception) {
            LOG.warn("Could not access LafManager font cache", e)
            null
        }
    }
}
