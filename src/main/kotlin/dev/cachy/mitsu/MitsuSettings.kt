package dev.cachy.mitsu

import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.components.PersistentStateComponent
import com.intellij.openapi.components.State
import com.intellij.openapi.components.Storage
import com.intellij.util.xmlb.XmlSerializerUtil
import com.intellij.util.xmlb.annotations.XCollection

@State(name = "MitsuThemeSettings", storages = [Storage("mitsu-theme.xml")])
class MitsuSettings : PersistentStateComponent<MitsuSettings> {
    var asciiArtPreset: String = AsciiArt.Preset.MINIMAL.name
    var showStatusBar: Boolean = true
    var statusBarShowNote: Boolean = true
    var rotateQuotes: Boolean = false
    var quoteIntervalSeconds: Int = 25
    var welcomeShown: Boolean = false

    @XCollection(style = XCollection.Style.v2)
    var dashboardGoals: MutableList<MitsuDashboardGoal> = MitsuDashboardGoal.defaultGoals()

    override fun getState(): MitsuSettings = this

    override fun loadState(state: MitsuSettings) {
        XmlSerializerUtil.copyBean(state, this)
        if (dashboardGoals.isEmpty()) {
            dashboardGoals = MitsuDashboardGoal.defaultGoals()
        }
    }

    fun saveGoals(goals: List<MitsuDashboardGoal>) {
        dashboardGoals.clear()
        dashboardGoals.addAll(goals)
    }

    companion object {
        fun getInstance(): MitsuSettings =
            ApplicationManager.getApplication().getService(MitsuSettings::class.java)
    }
}
