package dev.cachy.mitsu

import com.intellij.openapi.project.Project
import com.intellij.openapi.wm.ToolWindowManager

object MitsuDashboard {
    const val TOOL_WINDOW_ID = "Mitsu Dashboard"

    fun open(project: Project) {
        ToolWindowManager.getInstance(project).getToolWindow(TOOL_WINDOW_ID)?.activate(null)
    }
}
