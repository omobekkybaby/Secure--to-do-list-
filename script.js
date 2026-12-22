// Select HTML elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

// Add a new task
addTaskBtn.addEventListener("click", function() {

const taskText = taskInput.value.trim();

// Prevent empty tasks
if (taskText === "") {
    alert("Please enter a task.");
    return;
}

// Create a new list item
const li = document.createElement("li");

// Display task text safely
li.textContent = taskText;

// Add task to the list
taskList.appendChild(li);

// Clear input field
taskInput.value = "";

});function addTask() {
    let taskInput = document.getElementById("taskInput");
    let taskList = document.getElementById("taskList");

    let task = taskInput.value;

    if (task === "") {
        alert("Please enter a task!");
        return;
    }

    let listItem = document.createElement("li");
    listItem.textContent = task;

    let deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";

    deleteButton.onclick = function() {
        listItem.remove();
    };

    listItem.appendChild(deleteButton);
    taskList.appendChild(listItem);

    taskInput.value = "";
}
