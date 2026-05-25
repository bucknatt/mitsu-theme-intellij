package dev.cachy.mitsu

import com.intellij.ide.AppLifecycleListener
import com.intellij.ide.ui.LafManager
import com.intellij.ide.ui.LafManagerListener
import com.intellij.openapi.application.ApplicationManager
import com.intellij.util.concurrency.AppExecutorUtil
import java.util.concurrent.TimeUnit

class MitsuLafListener : AppLifecycleListener {
    override fun appStarted() {
        LafManager.getInstance().addLafManagerListener(
            LafManagerListener {
                ApplicationManager.getApplication().invokeLater {
                    MitsuLafFontCache.repairIfMitsuTheme()
                    MitsuDashboardRefresh.fire()
                }
            },
        )
        scheduleRepairs()
    }

    /** LafManager finishes theme setup after cold start; retry cache clear + Appearance refresh. */
    private fun scheduleRepairs() {
        val app = ApplicationManager.getApplication()
        val run = Runnable { app.invokeLater { MitsuLafFontCache.repairIfMitsuTheme() } }
        app.invokeLater(run)
        val scheduler = AppExecutorUtil.getAppScheduledExecutorService()
        for (delayMs in listOf(500L, 1500L, 4000L)) {
            scheduler.schedule(run, delayMs, TimeUnit.MILLISECONDS)
        }
    }
}
