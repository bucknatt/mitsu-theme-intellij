package dev.cachy.mitsu

import com.intellij.openapi.project.Project
import com.intellij.openapi.util.Disposer
import com.intellij.openapi.wm.ToolWindow
import com.intellij.openapi.wm.ToolWindowFactory
import com.intellij.ui.content.ContentFactory
import com.intellij.openapi.util.IconLoader
import javax.swing.Icon

class MitsuDashboardToolWindowFactory : ToolWindowFactory {
    override fun createToolWindowContent(project: Project, toolWindow: ToolWindow) {
        toolWindow.setIcon(DASHBOARD_ICON)
        val disposable = Disposer.newDisposable("MitsuDashboard")
        Disposer.register(toolWindow.disposable, disposable)
        val panel = MitsuDashboardPanel(project, disposable)
        val content = ContentFactory.getInstance().createContent(panel, "", false)
        content.preferredFocusableComponent = panel
        toolWindow.contentManager.addContent(content)
    }

    companion object {
        val DASHBOARD_ICON: Icon = IconLoader.getIcon("/icons/mitsu-dashboard.svg", MitsuDashboardToolWindowFactory::class.java)
    }
}
