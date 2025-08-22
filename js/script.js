(() => {
      const taskInput = document.getElementById('task-input');
      const dueDateInput = document.getElementById('due-date-input');
      const addBtn = document.getElementById('add-task-btn');
      const todoList = document.getElementById('todo-list');
      const noTasksText = document.getElementById('no-tasks-text');
      const totalTasksSpan = document.getElementById('total-tasks');
      const tasksCompletedSpan = document.getElementById('tasks-completed');
      const tasksPendingSpan = document.getElementById('tasks-pending');
      const taskProgressSpan = document.getElementById('task-progress');
      const progressBar = document.getElementById('progress-bar');
      const searchInput = document.getElementById('search-input');
      const filterBtn = document.getElementById('filter-btn');
      const deleteAllBtn = document.getElementById('delete-all-btn');
      let tasks = [];
      let filteredTasks = [];
      let filterActive = false;

      function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const pending = total - completed;
        const progressPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
        totalTasksSpan.textContent = total;
        tasksCompletedSpan.textContent = completed;
        tasksPendingSpan.textContent = pending;
        taskProgressSpan.textContent = progressPercent + '%';
        progressBar.style.width = progressPercent + '%';
      }

      function saveTasks() {
        localStorage.setItem('todo-tasks', JSON.stringify(tasks));
      }

      function loadTasks() {
        const saved = localStorage.getItem('todo-tasks');
        if (saved) {
          tasks = JSON.parse(saved);
        }
      }

      function createTaskElement(task) {
        const taskItem = document.createElement('section');
        taskItem.classList.add('grid', 'grid-cols-12', 'gap-3', 'items-center', 'border-b', 'border-slate-700', 'py-2', 'hover:bg-slate-800', 'transition-colors', 'cursor-default');

        // Task text + checkbox
        const taskTextWrapper = document.createElement('div');
        taskTextWrapper.className = 'col-span-6 flex items-center gap-3';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        checkbox.setAttribute('aria-label', `Set task '${task.text}' as completed`);
        checkbox.className = 'w-5 h-5 text-indigo-600 bg-slate-700 border-slate-600 rounded cursor-pointer transition focus:ring-indigo-500 focus:ring-2';

        checkbox.addEventListener('change', () => {
          task.completed = checkbox.checked;
          renderTaskList();
          updateStats();
          saveTasks();
        });

        const taskText = document.createElement('span');
        taskText.textContent = task.text;
        taskText.className = task.completed ? 'line-through text-slate-500 select-text' : 'select-text';
        taskText.title = task.text;

        taskTextWrapper.appendChild(checkbox);
        taskTextWrapper.appendChild(taskText);

        // Due Date
        const dueDateDiv = document.createElement('div');
        dueDateDiv.className = 'col-span-2';
        const dueDateFormatted = new Date(task.dueDate).toLocaleDateString(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' });
        dueDateDiv.textContent = dueDateFormatted || "-";

        // Status (Completed/Pending)
        const statusDiv = document.createElement('div');
        statusDiv.className = 'col-span-2';
        statusDiv.textContent = task.completed ? "Completed" : "Pending";
        statusDiv.classList.add(task.completed ? 'text-green-400' : 'text-yellow-400', 'font-semibold');

        // Actions buttons
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'col-span-2 flex justify-end gap-3 pr-3';

        // Edit button
        const editBtn = document.createElement('button');
        editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
        editBtn.className = 'icon-btn text-indigo-500 hover:text-indigo-400 transition';
        editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19v4h4L19.5 7.5z"/></svg>`;
        editBtn.onclick = () => editTask(task.id);

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
        deleteBtn.className = 'icon-btn text-red-500 hover:text-red-400 transition';
        deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M3 6h18"></path><path d="M19 6L18 19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`;
        deleteBtn.onclick = () => {
          tasks = tasks.filter(t => t.id !== task.id);
          renderTaskList();
          updateStats();
          saveTasks();
        };

        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(deleteBtn);

        taskItem.appendChild(taskTextWrapper);
        taskItem.appendChild(dueDateDiv);
        taskItem.appendChild(statusDiv);
        taskItem.appendChild(actionsDiv);

        return taskItem;
      }

      function renderTaskList() {
        todoList.innerHTML = '';
        const listToRender = filterActive ? filteredTasks : tasks;
        if (listToRender.length === 0) {
          noTasksText.style.display = 'block';
        } else {
          noTasksText.style.display = 'none';
          listToRender.forEach(task => {
            todoList.appendChild(createTaskElement(task));
          });
        }
      }

      function addTask() {
        const text = taskInput.value.trim();
        const dueDate = dueDateInput.value;
        if (!text) {
          alert('Please enter a task description.');
          return;
        }
        if (!dueDate) {
          alert('Please select a due date.');
          return;
        }
        const newTask = {
          id: Date.now(),
          text,
          dueDate,
          completed: false
        };
        tasks.push(newTask);
        taskInput.value = '';
        dueDateInput.value = '';
        filterActive = false;
        filteredTasks = [];
        renderTaskList();
        updateStats();
        saveTasks();
      }

      // Search feature
      searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        if (query === '') {
          filterActive = false;
          filteredTasks = [];
          renderTaskList();
        } else {
          filterActive = true;
          filteredTasks = tasks.filter(t => t.text.toLowerCase().includes(query));
          renderTaskList();
        }
      });

      // Filter button (basic toggle completed/pending/all)
      filterBtn.addEventListener('click', () => {
        if (!filterActive) {
          // Filter to completed only
          filterActive = true;
          filteredTasks = tasks.filter(t => t.completed);
          filterBtn.textContent = 'SHOW ALL';
          renderTaskList();
        } else {
          filterActive = false;
          filteredTasks = [];
          filterBtn.textContent = 'FILTER';
          renderTaskList();
        }
      });

      // Delete all tasks
      deleteAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete ALL tasks? This action cannot be undone.')) {
          tasks = [];
          filteredTasks = [];
          filterActive = false;
          renderTaskList();
          updateStats();
          saveTasks();
        }
      });

      addBtn.addEventListener('click', addTask);

      // Allow Enter key to add task when focused on input
      taskInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          addTask();
        }
      });

      dueDateInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          addTask();
        }
      });

      // Load saved tasks
      loadTasks();
      renderTaskList();
      updateStats();

    })();