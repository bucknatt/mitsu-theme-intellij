package dev.cachy.mitsu

import com.intellij.ui.JBColor
import java.awt.Color
import java.awt.Dimension
import java.awt.Graphics
import java.awt.Graphics2D
import java.awt.RenderingHints
import javax.swing.JPanel
import javax.swing.Timer
import kotlin.random.Random

class MitsuEqualizerPanel : JPanel() {
    private val barCount = 12
    private var levels = FloatArray(barCount) { 0.3f }
    private var timer: Timer? = null

    init {
        isOpaque = false
        preferredSize = Dimension(280, 36)
    }

    fun setAnimating(enabled: Boolean) {
        timer?.stop()
        timer = null
        if (!enabled) {
            levels.fill(0.35f)
            repaint()
            return
        }
        timer = Timer(120) {
            for (i in levels.indices) {
                levels[i] = (levels[i] + (Random.nextFloat() - 0.45f) * 0.25f).coerceIn(0.12f, 1f)
            }
            repaint()
        }.also {
            it.isRepeats = true
            it.start()
        }
    }

    override fun paintComponent(g: Graphics) {
        super.paintComponent(g)
        val g2 = g as Graphics2D
        g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON)
        val w = width.toFloat()
        val h = height.toFloat()
        val gap = 4f
        val barW = (w - gap * (barCount + 1)) / barCount
        val colors = themeBarColors()
        for (i in 0 until barCount) {
            val level = levels[i]
            val barH = h * level * 0.9f
            val x = gap + i * (barW + gap)
            val y = h - barH
            g2.color = colors[i % colors.size]
            g2.fillRoundRect(x.toInt(), y.toInt(), barW.toInt().coerceAtLeast(2), barH.toInt().coerceAtLeast(2), 4, 4)
        }
    }

    private fun themeBarColors(): List<Color> = listOf(
        JBColor.namedColor("Label.infoForeground", Color(0x40, 0xE0, 0xD0)),
        JBColor(Color(0x00, 0xE5, 0xFF), Color(0x00, 0xC8, 0xE0)),
        JBColor(Color(0xFF, 0x66, 0xCC), Color(0xE0, 0x50, 0xA8)),
        JBColor(Color(0xFE, 0xE4, 0x40), Color(0xD4, 0xC0, 0x30)),
    )

    override fun removeNotify() {
        timer?.stop()
        super.removeNotify()
    }
}
