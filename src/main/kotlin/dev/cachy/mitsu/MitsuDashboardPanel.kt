package dev.cachy.mitsu

import com.intellij.openapi.Disposable
import com.intellij.openapi.project.Project
import com.intellij.openapi.util.Disposer
import com.intellij.ui.components.JBCheckBox
import com.intellij.ui.components.JBLabel
import com.intellij.ui.components.JBScrollPane
import com.intellij.ui.components.JBTextField
import com.intellij.util.ui.JBUI
import com.intellij.util.ui.UIUtil
import java.awt.BorderLayout
import java.awt.Dimension
import javax.swing.JComponent
import java.awt.event.KeyAdapter
import java.awt.event.KeyEvent
import javax.swing.BorderFactory
import javax.swing.Box
import javax.swing.BoxLayout
import javax.swing.DefaultComboBoxModel
import javax.swing.JButton
import javax.swing.JComboBox
import javax.swing.JPanel
import javax.swing.JTextArea
import javax.swing.Timer

class MitsuDashboardPanel(
    private val project: Project?,
    parentDisposable: Disposable,
) : JPanel(BorderLayout()) {

    private val settings = MitsuSettings.getInstance()
    private val quoteArea = JTextArea()
    private val progressLabel = JBLabel()
    private val asciiArea = JTextArea()
    private val asciiCombo = JComboBox(DefaultComboBoxModel(AsciiArt.Preset.entries.map { it.label }.toTypedArray()))
    private val newGoalField = JBTextField()
    private val goalsListPanel = JPanel()
    private val goalsEmptyLabel = JBLabel("No goals yet. Add one with + Add goal.")
    private val equalizer = MitsuEqualizerPanel()
    private val goalsScroll = JBScrollPane()
    private var quoteIndex = 0
    private var quoteTimer: Timer? = null

    init {
        goalsListPanel.layout = BoxLayout(goalsListPanel, BoxLayout.Y_AXIS)
        goalsEmptyLabel.foreground = UIUtil.getLabelDisabledForeground()

        val pad = JBUI.scale(4)
        border = JBUI.Borders.empty(pad)

        val content = JPanel()
        content.layout = BoxLayout(content, BoxLayout.Y_AXIS)
        content.add(buildAsciiSection(pad))
        content.add(Box.createVerticalStrut(pad))
        content.add(buildGoalsSection(pad))
        content.add(Box.createVerticalStrut(pad))
        content.add(buildQuoteSection(pad))

        val equalizerWrapper = JPanel(BorderLayout())
        equalizerWrapper.border = BorderFactory.createTitledBorder("Visualizer")
        equalizerWrapper.add(equalizer, BorderLayout.CENTER)

        add(content, BorderLayout.CENTER)
        add(equalizerWrapper, BorderLayout.SOUTH)

        MitsuDashboardRefresh.subscribe(parentDisposable) { refreshAll() }

        Disposer.register(parentDisposable) {
            quoteTimer?.stop()
            equalizer.setAnimating(false)
        }

        refreshAll()
        startQuoteTimerIfNeeded()
    }

    fun refreshAll() {
        refreshAscii()
        refreshGoals()
        refreshQuoteDisplay()
        startQuoteTimerIfNeeded()
        equalizer.setAnimating(true)
        revalidate()
        repaint()
    }

    private fun buildAsciiSection(pad: Int): JPanel {
        val panel = JPanel(BorderLayout())
        panel.border = JBUI.Borders.emptyBottom(pad)

        val controls = JPanel(BorderLayout())
        controls.add(JBLabel("ASCII preset:"), BorderLayout.WEST)
        controls.add(asciiCombo, BorderLayout.CENTER)
        asciiCombo.selectedItem = AsciiArt.normalize(settings.asciiArtPreset).label
        asciiCombo.addActionListener { refreshAscii() }

        asciiArea.isEditable = false
        asciiArea.lineWrap = false
        asciiArea.rows = 4
        asciiArea.border = BorderFactory.createEmptyBorder(pad, 0, 0, 0)

        panel.add(controls, BorderLayout.NORTH)
        panel.add(asciiArea, BorderLayout.CENTER)
        return panel
    }

    private fun buildGoalsSection(pad: Int): JPanel {
        val outer = JPanel(BorderLayout())
        outer.border = BorderFactory.createTitledBorder("Focus progress")

        progressLabel.border = JBUI.Borders.emptyBottom(pad)

        newGoalField.emptyText.text = "New goal..."
        newGoalField.addKeyListener(object : KeyAdapter() {
            override fun keyPressed(e: KeyEvent) {
                if (e.keyCode == KeyEvent.VK_ENTER) {
                    e.consume()
                    addGoal()
                }
            }
        })
        val addBtn = JButton("+ Add goal")
        addBtn.addActionListener { addGoal() }
        val clearBtn = JButton("Clear done")
        clearBtn.addActionListener { clearDoneGoals() }

        val controlHeight = addBtn.preferredSize.height
        val inputColumn = JPanel()
        inputColumn.layout = BoxLayout(inputColumn, BoxLayout.Y_AXIS)
        val controlGap = JBUI.scale(4)
        val goalControls = listOf(newGoalField, addBtn, clearBtn)
        goalControls.forEachIndexed { index, control ->
            stretchControlToColumnWidth(control, controlHeight)
            inputColumn.add(control)
            if (index < goalControls.lastIndex) {
                inputColumn.add(Box.createVerticalStrut(controlGap))
            }
        }

        goalsScroll.viewport.view = goalsListPanel
        goalsScroll.border = BorderFactory.createEmptyBorder()
        goalsScroll.horizontalScrollBarPolicy = JBScrollPane.HORIZONTAL_SCROLLBAR_NEVER
        goalsScroll.verticalScrollBarPolicy = JBScrollPane.VERTICAL_SCROLLBAR_NEVER
        goalsScroll.preferredSize = Dimension(0, JBUI.scale(56))

        val body = JPanel()
        body.layout = BoxLayout(body, BoxLayout.Y_AXIS)
        body.add(progressLabel)
        body.add(inputColumn)
        body.add(Box.createVerticalStrut(pad))
        body.add(goalsScroll)
        body.add(goalsEmptyLabel)

        outer.add(body, BorderLayout.CENTER)
        return outer
    }

    private fun buildQuoteSection(pad: Int): JPanel {
        val quoteRow = JPanel(BorderLayout())
        quoteRow.border = BorderFactory.createTitledBorder("Quote")

        quoteArea.isEditable = false
        quoteArea.lineWrap = true
        quoteArea.wrapStyleWord = true
        quoteArea.isOpaque = false
        quoteArea.font = UIUtil.getLabelFont()
        quoteArea.foreground = UIUtil.getLabelForeground()
        quoteArea.background = UIUtil.getPanelBackground()
        quoteArea.border = JBUI.Borders.empty(pad)
        quoteArea.margin = JBUI.insets(pad)

        val nextBtn = JButton("Next quote")
        nextBtn.addActionListener { advanceQuote() }

        val row = JPanel(BorderLayout(JBUI.scale(6), 0))
        row.add(quoteArea, BorderLayout.CENTER)
        row.add(nextBtn, BorderLayout.EAST)
        quoteRow.add(row, BorderLayout.CENTER)
        return quoteRow
    }

    private fun stretchControlToColumnWidth(control: JComponent, height: Int) {
        control.alignmentX = 0f
        control.preferredSize = Dimension(control.preferredSize.width, height)
        control.minimumSize = Dimension(0, height)
        control.maximumSize = Dimension(Int.MAX_VALUE, height)
    }

    private fun refreshAscii() {
        val preset = AsciiArt.Preset.entries.find { it.label == asciiCombo.selectedItem }
            ?: AsciiArt.Preset.MINIMAL
        settings.asciiArtPreset = preset.name
        asciiArea.text = AsciiArt.textFor(preset) ?: "Your melody, your style. Choose ascii."
        asciiCombo.selectedItem = preset.label
    }

    private fun refreshGoals() {
        goalsListPanel.removeAll()
        val goals = settings.dashboardGoals
        val doneCount = goals.count { it.done }
        progressLabel.text = if (goals.isEmpty()) {
            "No goals tracked"
        } else {
            "$doneCount / ${goals.size} goals done"
        }
        goalsEmptyLabel.isVisible = goals.isEmpty()
        for (goal in goals) {
            goalsListPanel.add(createGoalRow(goal))
        }
        goalsListPanel.revalidate()
        goalsListPanel.repaint()
    }

    private fun createGoalRow(goal: MitsuDashboardGoal): JPanel {
        val row = JPanel(BorderLayout())
        row.border = JBUI.Borders.emptyBottom(2)
        val check = JBCheckBox()
        check.isSelected = goal.done
        val label = JBLabel(goalLabelHtml(goal))
        check.addActionListener {
            toggleGoal(goal.id, check.isSelected)
        }
        row.add(check, BorderLayout.WEST)
        row.add(label, BorderLayout.CENTER)
        return row
    }

    private fun goalLabelHtml(goal: MitsuDashboardGoal): String {
        val escaped = goal.text
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
        return if (goal.done) {
            "<html><s>$escaped</s></html>"
        } else {
            "<html>$escaped</html>"
        }
    }

    private fun toggleGoal(id: String, done: Boolean) {
        val next = settings.dashboardGoals.map { g ->
            if (g.id == id) MitsuDashboardGoal(g.id, g.text, done) else g
        }
        settings.saveGoals(next)
        refreshGoals()
    }

    private fun addGoal() {
        val trimmed = newGoalField.text.trim()
        if (trimmed.isEmpty()) {
            MitsuNotifications.info(project, "Type a goal first.")
            return
        }
        val next = settings.dashboardGoals.toMutableList()
        next.add(MitsuDashboardGoal("goal-${System.currentTimeMillis()}", trimmed))
        settings.saveGoals(next)
        newGoalField.text = ""
        refreshGoals()
        MitsuNotifications.info(project, "Goal added.")
    }

    private fun clearDoneGoals() {
        val before = settings.dashboardGoals.size
        val next = settings.dashboardGoals.filter { !it.done }
        settings.saveGoals(next)
        val removed = before - next.size
        refreshGoals()
        val message = if (removed > 0) {
            "Removed $removed completed goal(s)."
        } else {
            "No completed goals to clear."
        }
        MitsuNotifications.info(project, message)
    }

    private fun refreshQuoteDisplay() {
        quoteArea.text = "\"${MitsuQuotes.lines[quoteIndex]}\""
        quoteArea.caretPosition = 0
    }

    private fun advanceQuote() {
        quoteIndex = (quoteIndex + 1) % MitsuQuotes.lines.size
        refreshQuoteDisplay()
    }

    private fun startQuoteTimerIfNeeded() {
        quoteTimer?.stop()
        if (!settings.rotateQuotes) return
        val interval = settings.quoteIntervalSeconds.coerceIn(10, 120) * 1000
        quoteTimer = Timer(interval) {
            advanceQuote()
        }.also { it.start() }
    }
}
