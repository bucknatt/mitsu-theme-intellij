package dev.cachy.mitsu

import com.intellij.openapi.Disposable
import com.intellij.openapi.util.Disposer
import java.util.concurrent.CopyOnWriteArrayList

/** Notifies open dashboard panels when settings or external state changes. */
object MitsuDashboardRefresh {
    private val listeners = CopyOnWriteArrayList<() -> Unit>()

    fun subscribe(parentDisposable: Disposable, listener: () -> Unit) {
        listeners.add(listener)
        Disposer.register(parentDisposable) { listeners.remove(listener) }
    }

    fun fire() {
        for (listener in listeners) {
            listener()
        }
    }
}
