package dev.cachy.mitsu

class MitsuDashboardGoal {
    var id: String = ""
    var text: String = ""
    var done: Boolean = false

    constructor()

    constructor(id: String, text: String, done: Boolean = false) {
        this.id = id
        this.text = text
        this.done = done
    }

    companion object {
        fun defaultGoals(): MutableList<MitsuDashboardGoal> = mutableListOf(
            MitsuDashboardGoal("goal-daily", "Review daily note"),
            MitsuDashboardGoal("goal-capture", "Capture 3 ideas"),
            MitsuDashboardGoal("goal-ship", "Ship one small improvement"),
        )
    }
}
