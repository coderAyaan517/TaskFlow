const columns = document.querySelectorAll(".task-column");
const todo = document.querySelector("#todo");
const toggleModal = document.querySelector("#toggleModal");
const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");
const closeModal = document.querySelector("#closeModal");
const taskTitle = document.querySelector("#taskTitle");
const taskDescription = document.querySelector("#taskDescription");
const taskPriority = document.querySelector("#taskPriority");
const taskDueDate = document.querySelector("#taskDueDate");
const addNewTask = document.querySelector("#addNewTask");

let dragElement = null;
let tasksData = {};

function updateTaskCount() {
    tasksData = {};

    columns.forEach(column => {
        const tasks = column.querySelectorAll(".task");
        const count = column.querySelector(".count");

        tasksData[column.id] = Array.from(tasks).map(task => ({
            title: task.querySelector("h2").textContent,
            description: task.querySelector("p").textContent,
            priority: task.dataset.priority || "medium",
            dueDate: task.dataset.dueDate || ""
        }));

        if (count) count.textContent = tasks.length;
    });

    localStorage.setItem("kanbanTasks", JSON.stringify(tasksData));
}

function addTask(title, description, column, priority = "medium", dueDate = "") {
    if (!title.trim()) return;

    const task = document.createElement("div");
    task.classList.add("task");
    task.setAttribute("draggable", "true");
    task.dataset.priority = priority;
    task.dataset.dueDate = dueDate;

    const heading = document.createElement("h2");
    heading.textContent = title;

    const detail = document.createElement("p");
    detail.textContent = description;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priorityLabel = document.createElement("span");
    priorityLabel.className = `priority priority-${priority}`;
    priorityLabel.textContent = priority;

    const dueDateLabel = document.createElement("span");
    dueDateLabel.className = "due-date";
    if (dueDate) {
        const date = new Date(`${dueDate}T00:00:00`);
        dueDateLabel.textContent = date.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric"
        });
    }

    meta.append(priorityLabel, dueDateLabel);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";

    task.append(heading, detail, meta, deleteBtn);
    column.appendChild(task);

    task.addEventListener("dragstart", () => {
        dragElement = task;
        task.classList.add("dragging");
    });

    task.addEventListener("dragend", () => {
        task.classList.remove("dragging");
    });

    deleteBtn.addEventListener("click", () => {
        task.remove();
        updateTaskCount();
    });
}

const savedTasks = localStorage.getItem("kanbanTasks");
if (savedTasks) {
    try {
        const data = JSON.parse(savedTasks);
        for (const columnId in data) {
            const column = document.querySelector(`#${columnId}`);
            if (!column || !Array.isArray(data[columnId])) continue;

            data[columnId].forEach(task => {
                addTask(
                    task.title,
                    task.description,
                    column,
                    task.priority,
                    task.dueDate
                );
            });
        }
    } catch (error) {
        console.error("Could not load saved Kanban tasks:", error);
    }
}

toggleModal.addEventListener("click", () => modal.classList.add("active"));
modalBg.addEventListener("click", () => modal.classList.remove("active"));
closeModal.addEventListener("click", () => modal.classList.remove("active"));

document.addEventListener("keydown", event => {
    if (event.key === "Escape") modal.classList.remove("active");
});

addNewTask.addEventListener("click", () => {
    if (!taskTitle.value.trim()) {
        taskTitle.focus();
        return;
    }

    addTask(
        taskTitle.value.trim(),
        taskDescription.value.trim(),
        todo,
        taskPriority.value,
        taskDueDate.value
    );
    updateTaskCount();

    modal.classList.remove("active");
    taskTitle.value = "";
    taskDescription.value = "";
    taskPriority.value = "medium";
    taskDueDate.value = "";
});

columns.forEach(column => {
    column.addEventListener("dragenter", event => {
        event.preventDefault();
        column.classList.add("hover-over");
    });

    column.addEventListener("dragleave", event => {
        if (!column.contains(event.relatedTarget)) {
            column.classList.remove("hover-over");
        }
    });

    column.addEventListener("dragover", event => event.preventDefault());

    column.addEventListener("drop", event => {
        event.preventDefault();
        if (dragElement) column.appendChild(dragElement);
        column.classList.remove("hover-over");
        dragElement = null;
        updateTaskCount();
    });
});

updateTaskCount();
