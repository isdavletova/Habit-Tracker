class HabitDashboard {
    constructor() {
        this.currentDate = new Date()
        this.habits = this.loadHabits()
        this.todos = this.loadTodos()
        this.init()
    }

    init() {
        this.updateGreeting()
        this.updateDateTime()
        this.renderCalendar()
        this.setupEventListeners()
        this.initializeCircleProgress()
    }

    setupEventListeners() {
        const addHabitBtn = document.getElementById("addHabitBtn")
        const closeModalBtn = document.getElementById("closeModal")
        const habitForm = document.getElementById("habitForm")
        const prevMonthBtn = document.getElementById("prevMonth")
        const nextMonthBtn = document.getElementById("nextMonth")
        const todayBtn = document.getElementById("todayBtn")
        const habitModal = document.getElementById("habitModal")

        addHabitBtn ? .addEventListener("click", () => this.openModal())
        closeModalBtn ? .addEventListener("click", () => this.closeModal())
        habitForm ? .addEventListener("submit", (e) => this.handleHabitSubmit(e))
        prevMonthBtn ? .addEventListener("click", () => this.previousMonth())
        nextMonthBtn ? .addEventListener("click", () => this.nextMonth())
        todayBtn ? .addEventListener("click", () => this.goToToday())

        habitModal ? .addEventListener("click", (e) => {
            if (e.target.id === "habitModal") this.closeModal()
        })

        this.setupTodoListeners()
    }

    setupTodoListeners() {
        const todoCheckboxes = document.querySelectorAll(".todo-checkbox")
        todoCheckboxes.forEach((checkbox) => {
            checkbox.addEventListener("change", () => {
                this.saveTodos()
            })
        })
    }

    updateGreeting() {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        const day = days[new Date().getDay()]
        const dayNameEl = document.querySelector(".day-name")
        if (dayNameEl) dayNameEl.textContent = day
    }

    updateDateTime() {
        const dateDisplay = document.querySelector(".date-display")
        if (!dateDisplay) return

        const now = new Date()
        const options = {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }

        const formatter = new Intl.DateTimeFormat("en-US", options)
        const parts = formatter.formatToParts(now)
        let formattedDate = ""

        for (const part of parts) {
            if (part.type === "literal" && part.value === ",") {
                formattedDate += ", "
            } else if (part.type !== "dayPeriod") {
                formattedDate += part.value
            }
        }

        dateDisplay.textContent = formattedDate + (now.getHours() >= 12 ? " pm" : " am")

        setTimeout(() => this.updateDateTime(), 60000)
    }

    renderCalendar() {
        const calendarEl = document.getElementById("calendar")
        if (!calendarEl) return

        const year = this.currentDate.getFullYear()
        const month = this.currentDate.getMonth()

        const firstDay = new Date(year, month, 1)
        const lastDay = new Date(year, month + 1, 0)
        const daysInMonth = lastDay.getDate()
        const startingDayOfWeek = firstDay.getDay()

        const monthYearEl = document.querySelector(".section-title")
        if (monthYearEl) {
            const monthNames = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December",
            ]
            monthYearEl.textContent = `${monthNames[month]}, ${year}`
        }

        calendarEl.innerHTML = ""

        const weekdayHeader = document.createElement("div")
        weekdayHeader.className = "calendar-weekday"
        const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

        weekdays.forEach((day) => {
            const dayEl = document.createElement("span")
            dayEl.className = "weekday"
            dayEl.textContent = day
            weekdayHeader.appendChild(dayEl)
        })

        calendarEl.appendChild(weekdayHeader)

        const daysGrid = document.createElement("div")
        daysGrid.className = "calendar"

        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement("div")
            emptyDay.className = "calendar-day other-month"
            emptyDay.textContent = new Date(year, month, 1 - (startingDayOfWeek - i)).getDate()
            daysGrid.appendChild(emptyDay)
        }

        const today = new Date()

        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement("div")
            dayEl.className = "calendar-day"
            dayEl.textContent = day

            if (
                year === today.getFullYear() &&
                month === today.getMonth() &&
                day === today.getDate()
            ) {
                dayEl.classList.add("today")
            }

            dayEl.addEventListener("click", () => {
                document
                    .querySelectorAll(".calendar-day")
                    .forEach((el) => el.classList.remove("selected"))
                dayEl.classList.add("selected")
            })

            daysGrid.appendChild(dayEl)
        }

        const remainingDays = 42 - (startingDayOfWeek + daysInMonth)
        for (let day = 1; day <= remainingDays; day++) {
            const emptyDay = document.createElement("div")
            emptyDay.className = "calendar-day other-month"
            emptyDay.textContent = day
            daysGrid.appendChild(emptyDay)
        }

        calendarEl.appendChild(daysGrid)
    }

    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1)
        this.renderCalendar()
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1)
        this.renderCalendar()
    }

    goToToday() {
        this.currentDate = new Date()
        this.renderCalendar()
    }

    openModal() {
        document.getElementById("habitModal") ? .classList.add("active")
    }

    closeModal() {
        document.getElementById("habitModal") ? .classList.remove("active")
    }

    handleHabitSubmit(e) {
        e.preventDefault()

        const name = document.getElementById("habitName").value
        const category = document.getElementById("habitCategory").value
        const time = document.getElementById("habitTime").value

        const habit = {
            id: Date.now(),
            name,
            category,
            time,
        }

        this.habits.push(habit)
        this.saveHabits()
        this.closeModal()
        e.target.reset()

        console.log("Habit created:", habit)
    }

    initializeCircleProgress() {
        const circleProgress = document.getElementById("circleProgress")
        if (!circleProgress) return

        const percentage = 58.2
        const radius = 50
        const circumference = 2 * Math.PI * radius
        const offset = circumference - (percentage / 100) * circumference

        circleProgress.style.strokeDasharray = circumference
        circleProgress.style.strokeDashoffset = offset
    }

    saveHabits() {
        localStorage.setItem("habits", JSON.stringify(this.habits))
    }

    loadHabits() {
        const stored = localStorage.getItem("habits")
        return stored ? JSON.parse(stored) : []
    }

    saveTodos() {
        const todoCheckboxes = document.querySelectorAll(".todo-checkbox")
        const todos = []

        todoCheckboxes.forEach((checkbox, index) => {
            todos.push({
                id: index,
                completed: checkbox.checked,
                text: checkbox.nextElementSibling ? .textContent || "",
            })
        })

        localStorage.setItem("todos", JSON.stringify(todos))
    }

    loadTodos() {
        const stored = localStorage.getItem("todos")
        return stored ? JSON.parse(stored) : []
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new HabitDashboard()
})