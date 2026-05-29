// 任务管理类
class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.currentCategory = 'all';
        this.currentSort = 'date-desc';
        this.editingTaskId = null;
        this.init();
    }

    // 初始化应用
    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.render();
        // 设置今天的日期为默认值
        document.getElementById('dateInput').valueAsDate = new Date();
    }

    // 设置事件监听
    setupEventListeners() {
        // 添加任务
        document.getElementById('addBtn').addEventListener('click', () => this.addTask());
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // 筛选按钮
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.render();
            });
        });

        // 分类筛选
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategory = e.target.dataset.category;
                this.render();
            });
        });

        // 排序
        document.getElementById('sortSelect').addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.render();
        });

        // 操作按钮
        document.getElementById('clearCompletedBtn').addEventListener('click', () => this.clearCompleted());
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
        document.getElementById('clearAllBtn').addEventListener('click', () => {
            if (confirm('确定要清除所有任务吗？此操作无法撤销！')) {
                this.clearAll();
            }
        });

        // 模态框
        const modal = document.getElementById('editModal');
        document.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeModal());
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEdit());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });
    }

    // 添加任务
    addTask() {
        const taskInput = document.getElementById('taskInput');
        const dateInput = document.getElementById('dateInput');
        const categorySelect = document.getElementById('categorySelect');

        const taskName = taskInput.value.trim();
        const taskDate = dateInput.value;
        const category = categorySelect.value;

        if (!taskName) {
            alert('请输入任务名称');
            return;
        }

        const newTask = {
            id: Date.now(),
            name: taskName,
            completed: false,
            date: taskDate || new Date().toISOString().split('T')[0],
            category: category,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.render();

        // 清空输入
        taskInput.value = '';
        dateInput.valueAsDate = new Date();
        categorySelect.value = 'work';
        taskInput.focus();
    }

    // 删除任务
    deleteTask(id) {
        if (confirm('确定要删除此任务吗？')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.render();
        }
    }

    // 切换任务完成状态
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    // 打开编辑模态框
    openEditModal(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        this.editingTaskId = id;
        document.getElementById('editTaskInput').value = task.name;
        document.getElementById('editDateInput').value = task.date;
        document.getElementById('editCategorySelect').value = task.category;

        document.getElementById('editModal').classList.add('show');
    }

    // 关闭编辑模态框
    closeModal() {
        document.getElementById('editModal').classList.remove('show');
        this.editingTaskId = null;
    }

    // 保存编辑
    saveEdit() {
        if (!this.editingTaskId) return;

        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (!task) return;

        const newName = document.getElementById('editTaskInput').value.trim();
        const newDate = document.getElementById('editDateInput').value;
        const newCategory = document.getElementById('editCategorySelect').value;

        if (!newName) {
            alert('任务名称不能为空');
            return;
        }

        task.name = newName;
        task.date = newDate;
        task.category = newCategory;

        this.saveTasks();
        this.render();
        this.closeModal();
    }

    // 清除已完成的任务
    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        if (completedCount === 0) {
            alert('没有已完成的任务');
            return;
        }
        if (confirm(`确定要删除 ${completedCount} 个已完成的任务吗？`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
        }
    }

    // 清除所有任务
    clearAll() {
        this.tasks = [];
        this.saveTasks();
        this.render();
    }

    // 导出数据为JSON
    exportData() {
        const dataStr = JSON.stringify(this.tasks, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `tasks_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }

    // 获取分类标签
    getCategoryLabel(category) {
        const labels = {
            work: '工作',
            personal: '个人',
            shopping: '购物',
            health: '健康',
            other: '其他'
        };
        return labels[category] || category;
    }

    // 筛选和排序任务
    getFilteredAndSortedTasks() {
        let filtered = this.tasks;

        // 按状态筛选
        if (this.currentFilter === 'active') {
            filtered = filtered.filter(t => !t.completed);
        } else if (this.currentFilter === 'completed') {
            filtered = filtered.filter(t => t.completed);
        }

        // 按分类筛选
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(t => t.category === this.currentCategory);
        }

        // 排序
        filtered.sort((a, b) => {
            if (this.currentSort === 'date-desc') {
                return new Date(b.date) - new Date(a.date);
            } else if (this.currentSort === 'date-asc') {
                return new Date(a.date) - new Date(b.date);
            } else if (this.currentSort === 'created') {
                return new Date(b.createdAt) - new Date(a.createdAt);
            }
        });

        return filtered;
    }

    // 格式化日期
    formatDate(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return '今天';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return '明天';
        } else {
            return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
        }
    }

    // 更新统计信息
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const active = total - completed;
        const progressRate = total === 0 ? 0 : Math.round((completed / total) * 100);

        document.getElementById('totalCount').textContent = total;
        document.getElementById('completedCount').textContent = completed;
        document.getElementById('activeCount').textContent = active;
        document.getElementById('progressRate').textContent = progressRate + '%';
    }

    // 渲染任务列表
    render() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filteredTasks = this.getFilteredAndSortedTasks();

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;
                li.innerHTML = `
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        ${task.completed ? 'checked' : ''}
                        onchange="app.toggleTask(${task.id})"
                    >
                    <div class="task-content">
                        <div class="task-header">
                            <span class="task-name">${this.escapeHtml(task.name)}</span>
                            <span class="task-category category-${task.category}">
                                ${this.getCategoryLabel(task.category)}
                            </span>
                        </div>
                        <div class="task-meta">
                            <span class="task-date">${this.formatDate(task.date)}</span>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="task-btn edit-btn" onclick="app.openEditModal(${task.id})">编辑</button>
                        <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})">删除</button>
                    </div>
                `;
                taskList.appendChild(li);
            });
        }

        this.updateStats();
    }

    // XSS防护：转义HTML
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // 保存任务到本地存储
    saveTasks() {
        localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
    }

    // 从本地存储加载任务
    loadTasks() {
        const stored = localStorage.getItem('todoTasks');
        this.tasks = stored ? JSON.parse(stored) : [];
    }
}

// 全局应用实例
let app;

// DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});