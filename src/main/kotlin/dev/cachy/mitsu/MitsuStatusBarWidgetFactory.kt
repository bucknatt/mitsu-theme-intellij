package dev.cachy.mitsu

import com.intellij.openapi.project.Project
import com.intellij.openapi.wm.StatusBar
import com.intellij.openapi.wm.StatusBarWidget
import com.intellij.openapi.wm.StatusBarWidgetFactory
import com.intellij.util.Consumer
import java.awt.event.MouseEvent

class MitsuStatusBarWidgetFactory : StatusBarWidgetFactory {
    override fun getId(): String = "MitsuStatusBar"

    override fun getDisplayName(): String = "Mitsu Theme Mode"

    override fun isAvailable(project: Project): Boolean = MitsuSettings.getInstance().showStatusBar

    override fun createWidget(project: Project): StatusBarWidget = MitsuStatusBarWidget()

    override fun disposeWidget(widget: StatusBarWidget) {}

    override fun canBeEnabledOn(statusBar: StatusBar): Boolean = true

    override fun isEnabledByDefault(): Boolean = true

    private class MitsuStatusBarWidget :
        StatusBarWidget,
        StatusBarWidget.TextPresentation {

        override fun ID(): String = "MitsuStatusBar"

        override fun getPresentation(): StatusBarWidget.WidgetPresentation = this

        override fun getTooltipText(): String =
            "Active Mitsu theme mode. Change under Settings → Appearance → Theme."

        override fun getText(): String {
            val settings = MitsuSettings.getInstance()
            val prefix = if (settings.statusBarShowNote) "♪ " else ""
            val mode = MitsuThemes.currentModeName() ?: "—"
            val preset = AsciiArt.normalize(settings.asciiArtPreset).label
            return "${prefix}Miku: $mode · $preset"
        }

        override fun getAlignment(): Float = 0f

        override fun getClickConsumer(): Consumer<MouseEvent>? = null
    }
}
