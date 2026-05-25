package dev.cachy.mitsu

import com.intellij.notification.Notification
import com.intellij.notification.NotificationAction
import com.intellij.notification.NotificationGroupManager
import com.intellij.notification.NotificationType
import com.intellij.openapi.actionSystem.AnActionEvent
import com.intellij.openapi.project.Project
import com.intellij.openapi.startup.ProjectActivity
import com.intellij.openapi.wm.ToolWindowManager
import com.intellij.util.concurrency.AppExecutorUtil

class MitsuWelcomeActivity : ProjectActivity {
    override suspend fun execute(project: Project) {
        val settings = MitsuSettings.getInstance()
        if (settings.welcomeShown) return
        settings.welcomeShown = true

        AppExecutorUtil.getAppScheduledExecutorService().execute {
            val notification = NotificationGroupManager.getInstance()
                .getNotificationGroup("Mitsu Theme")
                .createNotification(
                    "Mitsu Theme active",
                    "Pick a mode under Settings → Appearance → Theme, or open the Miku Dashboard.",
                    NotificationType.INFORMATION,
                )
            notification.addAction(
                object : NotificationAction("Open Miku Dashboard") {
                    override fun actionPerformed(e: AnActionEvent, notification: Notification) {
                        ToolWindowManager.getInstance(project).getToolWindow("Mitsu Dashboard")?.activate(null)
                    }
                },
            )
            notification.notify(project)
        }
    }
}
