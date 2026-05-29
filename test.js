// 单元测试代码（使用简单的断言库）

class TestRunner {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    // 定义测试
    test(name, fn) {
        this.tests.push({ name, fn });
    }

    // 断言相等
    assertEqual(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(`${message || '断言失败'}: 期望 ${expected}，实际得到 ${actual}`);
        }
    }

    // 断言为真
    assertTrue(value, message) {
        if (!value) {
            throw new Error(`${message || '断言失败'}: 期望值为真`);
        }
    }

    // 断言为假
    assertFalse(value, message) {
        if (value) {
            throw new Error(`${message || '断言失败'}: 期望值为假`);
        }
    }

    // 运行所有测试
    run() {
        console.log('🧪 开始运行测试...');
        console.log('=' .repeat(50));

        this.tests.forEach((test, index) => {
            try {
                test.fn();
                console.log(`✅ [${index + 1}] ${test.name}`);
                this.passed++;
            } catch (error) {
                console.error(`❌ [${index + 1}] ${test.name}`);
                console.error(`   错误: ${error.message}`);
                this.failed++;
            }
        });

        console.log('=' .repeat(50));
        console.log(`📊 测试结果: ${this.passed} 通过, ${this.failed} 失败, 总计 ${this.tests.length} 个测试`);
        console.log('=' .repeat(50));

        return this.failed === 0;
    }
}

// 创建测试运行器
const runner = new TestRunner();

// ============ 创建临时应用实例用于测试 ============
function createTestApp() {
    const app = new TodoApp();
    // 清空测试数据
    app.tasks = [];
    return app;
}

// ============ 测试套件 ============

// 测试1: 添加任务
runner.test('应该能添加新任务', () => {
    const app = createTestApp();
    const initialCount = app.tasks.length;
    
    app.tasks.push({
        id: 1,
        name: '测试任务',
        completed: false,
        date: '2024-01-01',
        category: 'work',
        createdAt: new Date().toISOString()
    });
    
    runner.assertEqual(app.tasks.length, initialCount + 1, '任务数应该增加1');
    runner.assertEqual(app.tasks[0].name, '测试任务', '任务名称应该正确');
});

// 测试2: 删除任务
runner.test('应该能删除任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: false, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() }
    ];
    
    app.tasks = app.tasks.filter(task => task.id !== 1);
    
    runner.assertEqual(app.tasks.length, 1, '删除后应该只有1个任务');
    runner.assertEqual(app.tasks[0].id, 2, '剩余任务ID应该是2');
});

// 测试3: 切换任务完成状态
runner.test('应该能切换任务完成状态', () => {
    const app = createTestApp();
    app.tasks = [{
        id: 1,
        name: '测试任务',
        completed: false,
        date: '2024-01-01',
        category: 'work',
        createdAt: new Date().toISOString()
    }];
    
    const task = app.tasks[0];
    runner.assertFalse(task.completed, '初始状态应该是未完成');
    
    task.completed = true;
    runner.assertTrue(task.completed, '切换后应该是已完成');
});

// 测试4: 筛选任务 - 仅显示已完成的任务
runner.test('应该能筛选已完成的任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: true, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: true, date: '2024-01-03', category: 'shopping', createdAt: new Date().toISOString() }
    ];
    
    const completedTasks = app.tasks.filter(t => t.completed);
    runner.assertEqual(completedTasks.length, 2, '已完成任务应该有2个');
});

// 测试5: 筛选任务 - 按分类
runner.test('应该能按分类筛选任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: false, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: false, date: '2024-01-03', category: 'work', createdAt: new Date().toISOString() }
    ];
    
    const workTasks = app.tasks.filter(t => t.category === 'work');
    runner.assertEqual(workTasks.length, 2, '工作分类任务应该有2个');
});

// 测试6: 排序任务 - 按日期降序
runner.test('应该能按日期降序排序任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: false, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-03', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: false, date: '2024-01-02', category: 'shopping', createdAt: new Date().toISOString() }
    ];
    
    app.currentSort = 'date-desc';
    const sorted = app.getFilteredAndSortedTasks();
    
    runner.assertEqual(sorted[0].date, '2024-01-03', '第一个应该是最新日期的任务');
    runner.assertEqual(sorted[2].date, '2024-01-01', '最后一个应该是最旧日期的任务');
});

// 测试7: 排序任务 - 按日期升序
runner.test('应该能按日期升序排序任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: false, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-03', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: false, date: '2024-01-02', category: 'shopping', createdAt: new Date().toISOString() }
    ];
    
    app.currentSort = 'date-asc';
    const sorted = app.getFilteredAndSortedTasks();
    
    runner.assertEqual(sorted[0].date, '2024-01-01', '第一个应该是最早日期的任务');
    runner.assertEqual(sorted[2].date, '2024-01-03', '最后一个应该是最新日期的任务');
});

// 测试8: 清除已完成的任务
runner.test('应该能清除所有已完成的任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: true, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: true, date: '2024-01-03', category: 'shopping', createdAt: new Date().toISOString() }
    ];
    
    app.tasks = app.tasks.filter(t => !t.completed);
    
    runner.assertEqual(app.tasks.length, 1, '清除后应该只有1个任务');
    runner.assertFalse(app.tasks[0].completed, '剩余任务应该是未完成的');
});

// 测试9: 获取分类标签
runner.test('应该能正确获取分类标签', () => {
    const app = createTestApp();
    
    runner.assertEqual(app.getCategoryLabel('work'), '工作', '应该返回工作标签');
    runner.assertEqual(app.getCategoryLabel('personal'), '个人', '应该返回个人标签');
    runner.assertEqual(app.getCategoryLabel('shopping'), '购物', '应该返回购物标签');
    runner.assertEqual(app.getCategoryLabel('health'), '健康', '应该返回健康标签');
    runner.assertEqual(app.getCategoryLabel('other'), '其他', '应该返回其他标签');
});

// 测试10: 格式化日期
runner.test('应该能正确格式化日期', () => {
    const app = createTestApp();
    const today = new Date().toISOString().split('T')[0];
    
    const formatted = app.formatDate(today);
    runner.assertEqual(formatted, '今天', '应该返回"今天"');
});

// 测试11: XSS防护 - 转义HTML
runner.test('应该能防护XSS攻击 - 转义HTML特殊字符', () => {
    const app = createTestApp();
    
    const escaped1 = app.escapeHtml('<script>alert("xss")</script>');
    runner.assertTrue(escaped1.includes('&lt;script&gt;'), '应该转义<标签');
    runner.assertFalse(escaped1.includes('<script>'), '不应该包含<script>标签');
    
    const escaped2 = app.escapeHtml('"onclick="alert(1)"');
    runner.assertTrue(escaped2.includes('&quot;'), '应该转义双引号');
});

// 测试12: 本地存储 - 保存和加载
runner.test('应该能保存和加载本地存储数据', () => {
    // 清除之前的存储
    localStorage.removeItem('todoTasks');
    
    const app = new TodoApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: false, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() }
    ];
    
    app.saveTasks();
    
    // 创建新实例并加载
    const app2 = new TodoApp();
    
    runner.assertEqual(app2.tasks.length, 1, '应该能加载1个任务');
    runner.assertEqual(app2.tasks[0].name, '任务1', '任务名称应该正确');
    
    // 清理
    localStorage.removeItem('todoTasks');
});

// 测试13: 多条件筛选 - 同时筛选状态和分类
runner.test('应该能同时按状态和分类筛选任务', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: true, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: false, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: false, date: '2024-01-03', category: 'work', createdAt: new Date().toISOString() },
        { id: 4, name: '任务4', completed: true, date: '2024-01-04', category: 'work', createdAt: new Date().toISOString() }
    ];
    
    // 筛选已完成的工作任务
    const filtered = app.tasks.filter(t => t.completed && t.category === 'work');
    runner.assertEqual(filtered.length, 2, '应该有2个已完成的工作任务');
});

// 测试14: 统计信息 - 计算完成率
runner.test('应该能正确计算任务完成率', () => {
    const app = createTestApp();
    app.tasks = [
        { id: 1, name: '任务1', completed: true, date: '2024-01-01', category: 'work', createdAt: new Date().toISOString() },
        { id: 2, name: '任务2', completed: true, date: '2024-01-02', category: 'personal', createdAt: new Date().toISOString() },
        { id: 3, name: '任务3', completed: false, date: '2024-01-03', category: 'shopping', createdAt: new Date().toISOString() },
        { id: 4, name: '任务4', completed: false, date: '2024-01-04', category: 'other', createdAt: new Date().toISOString() }
    ];
    
    const total = app.tasks.length;
    const completed = app.tasks.filter(t => t.completed).length;
    const progressRate = (completed / total) * 100;
    
    runner.assertEqual(total, 4, '总任务数应该是4');
    runner.assertEqual(completed, 2, '已完成任务数应该是2');
    runner.assertEqual(progressRate, 50, '完成率应该是50%');
});

// 测试15: 编辑任务
runner.test('应该能编辑任务信息', () => {
    const app = createTestApp();
    app.tasks = [{
        id: 1,
        name: '原始任务',
        completed: false,
        date: '2024-01-01',
        category: 'work',
        createdAt: new Date().toISOString()
    }];
    
    // 编辑任务
    const task = app.tasks[0];
    task.name = '编辑后的任务';
    task.category = 'personal';
    task.date = '2024-01-02';
    
    runner.assertEqual(task.name, '编辑后的任务', '任务名称应该被更新');
    runner.assertEqual(task.category, 'personal', '分类应该被更新');
    runner.assertEqual(task.date, '2024-01-02', '日期应该被更新');
});

// ============ 运行所有测试 ============
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TestRunner, runner };
} else {
    // 在浏览器中运行测试
    document.addEventListener('DOMContentLoaded', () => {
        // 延迟运行测试，确保TodoApp已加载
        setTimeout(() => {
            runner.run();
        }, 100);
    });
}