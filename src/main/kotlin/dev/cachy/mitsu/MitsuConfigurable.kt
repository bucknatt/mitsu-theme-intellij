package dev.cachy.mitsu

import com.intellij.openapi.options.Configurable
import com.intellij.ui.components.JBCheckBox
import com.intellij.ui.components.JBLabel
import com.intellij.ui.components.JBScrollPane
import com.intellij.util.ui.FormBuilder
import javax.swing.JComboBox
import javax.swing.JComponent
import javax.swing.JPanel
import javax.swing.JSpinner
import javax.swing.SpinnerNumberModel

class MitsuConfigurable : Configurable {
    private var panel: JPanel? = null
    private var asciiCombo: JComboBox<String>? = null
    private var statusBarCheck: JBCheckBox? = null
    private var statusBarNoteCheck: JBCheckBox? = null
    private var quotesCheck: JBCheckBox? = null
    private var quoteInterval: JSpinner? = null

    override fun getDisplayName(): String = "Mitsu Theme"

    override fun createComponent(): JComponent {
        val settings = MitsuSettings.getInstance()
        asciiCombo = JComboBox(AsciiArt.Preset.entries.filter { it != AsciiArt.Preset.OFF }.map { it.label }.toTypedArray())
        asciiCombo!!.selectedItem = AsciiArt.normalize(settings.asciiArtPreset).label

        statusBarCheck = JBCheckBox("Show status bar widget", settings.showStatusBar)
        statusBarNoteCheck = JBCheckBox("Show ♪ prefix on status bar", settings.statusBarShowNote)
        quotesCheck = JBCheckBox("Rotate quotes on dashboard", settings.rotateQuotes)
        quoteInterval = JSpinner(SpinnerNumberModel(settings.quoteIntervalSeconds, 5, 120, 5))

        val asciiPreview = javax.swing.JTextArea(AsciiArt.textForId(settings.asciiArtPreset) ?: "", 6, 40)
        asciiPreview.isEditable = false

        asciiCombo!!.addActionListener {
            val preset = AsciiArt.Preset.entries.find { it.label == asciiCombo!!.selectedItem }
            asciiPreview.text = preset?.let { AsciiArt.textFor(it) } ?: ""
        }

        panel = FormBuilder.createFormBuilder()
            .addComponent(JBLabel("Fan-inspired Mitsu settings (no official Crypton media)."))
            .addSeparator()
            .addLabeledComponent("ASCII preset:", asciiCombo!!)
            .addComponent(JBScrollPane(asciiPreview))
            .addComponent(statusBarCheck!!)
            .addComponent(statusBarNoteCheck!!)
            .addComponent(quotesCheck!!)
            .addLabeledComponent("Quote interval (seconds):", quoteInterval!!)
            .addComponent(
                JBLabel(
                    "<html>Concert-stage wallpapers (per-mode glow) are built into each Mitsu theme " +
                        "(editor + empty frame; Appearance → Theme).</html>",
                ),
            )
            .addComponentFillVertically(JPanel(), 0)
            .panel

        return panel!!
    }

    override fun isModified(): Boolean {
        val settings = MitsuSettings.getInstance()
        val selected = AsciiArt.Preset.entries.find { it.label == asciiCombo!!.selectedItem }
        val asciiId = selected?.name ?: AsciiArt.Preset.MINIMAL.name
        return settings.asciiArtPreset != asciiId ||
            settings.showStatusBar != statusBarCheck!!.isSelected ||
            settings.statusBarShowNote != statusBarNoteCheck!!.isSelected ||
            settings.rotateQuotes != quotesCheck!!.isSelected ||
            settings.quoteIntervalSeconds != (quoteInterval!!.value as Int)
    }

    override fun reset() {
        val settings = MitsuSettings.getInstance()
        asciiCombo!!.selectedItem = AsciiArt.normalize(settings.asciiArtPreset).label
        statusBarCheck!!.isSelected = settings.showStatusBar
        statusBarNoteCheck!!.isSelected = settings.statusBarShowNote
        quotesCheck!!.isSelected = settings.rotateQuotes
        quoteInterval!!.value = settings.quoteIntervalSeconds
    }

    override fun apply() {
        val settings = MitsuSettings.getInstance()
        val selected = AsciiArt.Preset.entries.find { it.label == asciiCombo!!.selectedItem }
        settings.asciiArtPreset = selected?.name ?: AsciiArt.Preset.MINIMAL.name
        settings.showStatusBar = statusBarCheck!!.isSelected
        settings.statusBarShowNote = statusBarNoteCheck!!.isSelected
        settings.rotateQuotes = quotesCheck!!.isSelected
        settings.quoteIntervalSeconds = quoteInterval!!.value as Int
        MitsuDashboardRefresh.fire()
    }
}
