// app.js - 主应用逻辑

class App {
    constructor() {
        this.storageManager = new StorageManager();
        this.chartManager = new ChartManager();
        this.currentType = 'income';
        this.currentTheme = 'light';
        this.init();
    }

    // 初始化应用
    init() {
        this.setupEventListeners();
        this.loadSettings();
        this.loadCategories();
        this.setupDateInput();
        this.updateStats();
        this.loadTransactionHistory();
        this.updateDateTime();
        // 每秒更新一次时间
        setInterval(() => this.updateDateTime(), 1000);
    }

    // 更新日期时间
    updateDateTime() {
        const now = new Date();
        
        // 更新日期
        const dateOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        };
        document.getElementById('current-date').textContent = now.toLocaleDateString('zh-CN', dateOptions);
        
        // 更新时间（精确到分钟）
        const timeOptions = {
            hour: '2-digit',
            minute: '2-digit'
        };
        document.getElementById('current-time').textContent = now.toLocaleTimeString('zh-CN', timeOptions);
    }

    // 设置事件监听器
    setupEventListeners() {
        // 标签页切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });

        // 类型按钮切换
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchType(btn.dataset.type || btn.textContent.trim());
            });
        });

        // 保存按钮
        const saveBtn = document.getElementById('save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                console.log('Save button clicked');
                this.saveTransaction();
            });
        } else {
            console.error('Save button not found');
        }

        // 统计周期切换
        document.getElementById('stats-period').addEventListener('change', () => {
            this.updateStats();
        });

        // 设置按钮（下拉菜单）
        const settingsBtn = document.getElementById('settings-btn');
        const settingsMenu = document.getElementById('settings-menu');

        settingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsMenu.classList.toggle('show');
        });

        // 点击其他地方关闭下拉菜单
        document.addEventListener('click', () => {
            settingsMenu.classList.remove('show');
        });

        // 阻止下拉菜单内部点击事件冒泡
        settingsMenu.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // 下拉菜单项点击事件
        document.querySelectorAll('.dropdown-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const action = item.dataset.action;
                this.handleSettingsAction(action);
                settingsMenu.classList.remove('show');
            });
        });

        // 返回按钮
        document.getElementById('back-btn').addEventListener('click', () => {
            this.closeSettings();
        });

        // 语言切换
        document.getElementById('language').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // 主题切换
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTheme(btn.dataset.theme || btn.textContent.trim());
            });
        });

        // 管理分类按钮
        document.getElementById('manage-categories').addEventListener('click', () => {
            this.openCategoryPage();
        });

        // 返回分类页面按钮
        document.getElementById('back-from-category').addEventListener('click', () => {
            this.closeCategoryPage();
        });

        // 添加分类按钮
        document.getElementById('add-category-btn').addEventListener('click', () => {
            this.addCustomCategory();
        });

        // 导出数据按钮
        document.getElementById('export-data').addEventListener('click', () => {
            this.storageManager.exportData();
        });

        // 清空数据按钮
        document.getElementById('clear-data').addEventListener('click', () => {
            if (this.storageManager.clearData()) {
                alert('数据已清空');
                this.loadCategories();
                this.updateStats();
                this.loadTransactionHistory();
            }
        });

        // 搜索框
        document.getElementById('search').addEventListener('input', (e) => {
            this.searchTransactions(e.target.value);
        });
    }

    // 切换标签页
    switchTab(tabName) {
        // 隐藏所有标签页内容
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        // 移除所有标签按钮的活动状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // 显示选中的标签页内容
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // 激活选中的标签按钮
        document.querySelector(`.tab-btn[data-tab="${tabName}"]`).classList.add('active');

        // 如果切换到统计标签页，更新统计数据
        if (tabName === 'stats') {
            this.updateStats();
        }

        // 如果切换到历史标签页，加载交易历史
        if (tabName === 'history') {
            this.loadTransactionHistory();
        }
    }

    // 切换交易类型
    switchType(type) {
        this.currentType = type === '收入' ? 'income' : type === '支出' ? 'expense' : type;

        // 移除所有类型按钮的活动状态
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // 激活选中的类型按钮
        document.querySelector(`.type-btn.${this.currentType}`)?.classList.add('active');

        // 重新加载分类
        this.loadCategories();
    }

    // 加载分类
    loadCategories() {
        const categoryTags = document.getElementById('category-tags');
        const categories = this.storageManager.getCategories();
        const typeCategories = categories[this.currentType] || [];

        // 清空现有标签
        categoryTags.innerHTML = '';

        // 添加分类标签
        typeCategories.forEach(category => {
            const tag = document.createElement('div');
            tag.className = 'category-tag';
            tag.textContent = category;
            tag.dataset.category = category;
            
            tag.addEventListener('click', () => {
                // 移除所有标签的活动状态
                document.querySelectorAll('.category-tag').forEach(t => {
                    t.classList.remove('active');
                });
                // 激活当前标签
                tag.classList.add('active');
            });
            
            categoryTags.appendChild(tag);
        });
        
        // 如果有分类，默认选中第一个
        if (typeCategories.length > 0) {
            setTimeout(() => {
                const firstTag = categoryTags.querySelector('.category-tag');
                if (firstTag) {
                    firstTag.classList.add('active');
                }
            }, 100);
        }
    }

    // 设置日期输入为今天
    setupDateInput() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    }

    // 保存交易记录
    saveTransaction() {
        const amount = document.getElementById('amount').value;
        const selectedCategory = document.querySelector('.category-tag.active');
        const category = selectedCategory ? selectedCategory.dataset.category : '';
        const date = document.getElementById('date').value;
        const note = document.getElementById('note').value;

        if (!amount) {
            alert('请填写金额');
            return;
        }
        if (!category) {
            alert('请选择分类');
            return;
        }
        if (!date) {
            alert('请选择日期');
            return;
        }

        const transaction = {
            type: this.currentType,
            amount: parseFloat(amount),
            category,
            tags: [],
            date,
            note
        };

        this.storageManager.addTransaction(transaction);
        this.resetForm();
        this.updateStats();
        this.loadTransactionHistory();
        alert('保存成功');
    }

    // 处理设置菜单项点击
    handleSettingsAction(action) {
        switch (action) {
            case 'language':
                this.openSettings();
                break;
            case 'theme':
                this.openSettings();
                break;
            case 'categories':
                this.openCategoryPage();
                break;
            case 'export':
                this.storageManager.exportData();
                break;
            case 'clear':
                if (this.storageManager.clearData()) {
                    alert('数据已清空');
                    this.loadCategories();
                    this.updateStats();
                    this.loadTransactionHistory();
                }
                break;
        }
    }

    // 重置表单
    resetForm() {
        document.getElementById('amount').value = '';
        // 重置分类标签选中状态
        document.querySelectorAll('.category-tag').forEach(tag => {
            tag.classList.remove('active');
        });
        this.setupDateInput();
        document.getElementById('note').value = '';
    }

    // 更新统计数据
    updateStats() {
        const period = document.getElementById('stats-period').value;
        const stats = this.storageManager.getStatistics(period);
        const transactions = this.storageManager.getTransactionsByPeriod(period);

        // 更新统计数字
        document.getElementById('total-income').textContent = `¥${stats.totalIncome.toFixed(2)}`;
        document.getElementById('total-expense').textContent = `¥${stats.totalExpense.toFixed(2)}`;
        document.getElementById('balance').textContent = `¥${stats.balance.toFixed(2)}`;

        // 更新图表
        this.chartManager.updateCharts(this.storageManager, period);
    }

    // 加载交易历史
    loadTransactionHistory() {
        const transactionList = document.getElementById('transaction-list');
        const transactions = this.storageManager.getTransactions().reverse();

        transactionList.innerHTML = '';

        if (transactions.length === 0) {
            transactionList.innerHTML = '<div class="no-transactions">暂无交易记录</div>';
            return;
        }

        transactions.forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.className = `transaction-item ${transaction.type}`;
            transactionItem.innerHTML = `
                <div class="transaction-info">
                    <div class="transaction-category">${transaction.category}</div>
                    <div class="transaction-date">${transaction.date}</div>
                    ${transaction.note ? `<div class="transaction-note">${transaction.note}</div>` : ''}
                    ${transaction.tags && transaction.tags.length > 0 ? `<div class="transaction-note">标签: ${transaction.tags.join(', ')}</div>` : ''}
                </div>
                <div class="transaction-amount">${transaction.type === 'income' ? '+' : '-' }¥${parseFloat(transaction.amount).toFixed(2)}</div>
                <div class="transaction-actions">
                    <button class="edit-btn" data-id="${transaction.id}">✏️</button>
                    <button class="delete-btn" data-id="${transaction.id}">🗑️</button>
                </div>
            `;
            transactionList.appendChild(transactionItem);
        });

        // 添加编辑和删除事件监听器
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.editTransaction(btn.dataset.id);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.deleteTransaction(btn.dataset.id);
            });
        });
    }

    // 编辑交易记录
    editTransaction(id) {
        // 这里可以实现编辑功能
        alert('编辑功能开发中');
    }

    // 删除交易记录
    deleteTransaction(id) {
        if (confirm('确定要删除这条交易记录吗？')) {
            this.storageManager.deleteTransaction(id);
            this.updateStats();
            this.loadTransactionHistory();
            alert('删除成功');
        }
    }

    // 搜索交易记录
    searchTransactions(query) {
        const transactionItems = document.querySelectorAll('.transaction-item');
        
        transactionItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(query.toLowerCase())) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // 打开设置页面
    openSettings() {
        document.getElementById('settings-page').classList.add('active');
    }

    // 关闭设置页面
    closeSettings() {
        document.getElementById('settings-page').classList.remove('active');
    }

    // 打开分类页面
    openCategoryPage() {
        document.getElementById('category-page').classList.add('active');
        this.loadCategoryManagement();
    }

    // 关闭分类页面
    closeCategoryPage() {
        document.getElementById('category-page').classList.remove('active');
        this.loadCategories();
    }

    // 加载分类管理
    loadCategoryManagement() {
        const defaultCategories = this.storageManager.defaultCategories;
        const customCategories = this.storageManager.getCategories();

        // 加载默认分类
        const defaultCategoryList = document.getElementById('default-categories');
        defaultCategoryList.innerHTML = '';

        Object.keys(defaultCategories).forEach(type => {
            defaultCategories[type].forEach(category => {
                const tag = document.createElement('div');
                tag.className = 'category-tag';
                tag.innerHTML = `${category} <span class="type-badge">${type === 'income' ? '收入' : '支出'}</span>`;
                defaultCategoryList.appendChild(tag);
            });
        });

        // 加载自定义分类
        const customCategoryList = document.getElementById('custom-categories');
        customCategoryList.innerHTML = '';

        Object.keys(customCategories).forEach(type => {
            const typeCategories = customCategories[type].filter(cat => 
                !defaultCategories[type].includes(cat)
            );

            typeCategories.forEach(category => {
                const tag = document.createElement('div');
                tag.className = 'category-tag';
                tag.innerHTML = `
                    ${category} <span class="type-badge">${type === 'income' ? '收入' : '支出'}</span>
                    <button class="remove-btn" data-type="${type}" data-category="${category}">×</button>
                `;
                customCategoryList.appendChild(tag);
            });
        });

        // 添加删除事件监听器
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.removeCategory(btn.dataset.type, btn.dataset.category);
            });
        });
    }

    // 添加自定义分类
    addCategory() {
        const newCategory = document.getElementById('new-category').value.trim();
        if (!newCategory) {
            alert('请输入分类名称');
            return;
        }

        const success = this.storageManager.addCategory(this.currentType, newCategory);
        if (success) {
            document.getElementById('new-category').value = '';
            this.loadCategoryManagement();
            alert('分类添加成功');
        } else {
            alert('分类已存在');
        }
    }

    // 移除分类
    removeCategory(type, category) {
        if (confirm('确定要删除这个分类吗？')) {
            const success = this.storageManager.deleteCategory(type, category);
            if (success) {
                this.loadCategoryManagement();
                alert('分类删除成功');
            }
        }
    }

    // 加载设置
    loadSettings() {
        const settings = this.storageManager.getSettings();
        document.getElementById('language').value = settings.language || 'zh-CN';
        this.switchTheme(settings.theme || 'light');
    }

    // 切换主题
    switchTheme(theme) {
        this.currentTheme = theme === '白天' ? 'light' : theme === '黑夜' ? 'dark' : theme;

        // 移除所有主题按钮的活动状态
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // 激活选中的主题按钮
        document.querySelector(`.theme-btn.${this.currentTheme}`)?.classList.add('active');

        // 应用主题
        if (this.currentTheme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }

        // 保存设置
        this.storageManager.updateSettings({ theme: this.currentTheme });

        // 更新图表
        this.updateStats();
    }

    // 更改语言
    changeLanguage(language) {
        this.storageManager.updateSettings({ language });
        alert('语言设置已保存，刷新页面生效');
    }

    // 初始化图表管理器
    initChartManager() {
        // 这里可以添加图表管理器的初始化代码
    }
}

// 初始化应用
new App();

// 修复Chart.js导入问题
if (typeof Chart === 'undefined') {
    console.error('Chart.js is not loaded');
}

// 添加ChartManager类（如果未定义）
if (typeof ChartManager === 'undefined') {
    class ChartManager {
        constructor() {}
        updateCharts() {}
    }
}

// 添加StorageManager类（如果未定义）
if (typeof StorageManager === 'undefined') {
    class StorageManager {
        constructor() {
            this.storage = localStorage;
            this.defaultCategories = {
                income: ['工资', '奖金', '投资收益', '兼职', '其他收入'],
                expense: ['餐饮', '交通', '购物', '娱乐', '医疗', '教育', '房租', '水电费', '其他支出']
            };
            this.initializeStorage();
        }

        initializeStorage() {
            if (!this.storage.getItem('transactions')) {
                this.storage.setItem('transactions', JSON.stringify([]));
            }
            if (!this.storage.getItem('categories')) {
                this.storage.setItem('categories', JSON.stringify(this.defaultCategories));
            }
            if (!this.storage.getItem('settings')) {
                this.storage.setItem('settings', JSON.stringify({ language: 'zh-CN', theme: 'light' }));
            }
        }

        getTransactions() {
            return JSON.parse(this.storage.getItem('transactions') || '[]');
        }

        getTransactionsByPeriod(period) {
            return this.getTransactions();
        }

        getStatistics(period) {
            return {
                totalIncome: 0,
                totalExpense: 0,
                balance: 0,
                categoryExpenses: {}
            };
        }

        getCategories() {
            return JSON.parse(this.storage.getItem('categories') || JSON.stringify(this.defaultCategories));
        }

        updateSettings(settings) {
            const current = JSON.parse(this.storage.getItem('settings') || JSON.stringify({ language: 'zh-CN', theme: 'light' }));
            this.storage.setItem('settings', JSON.stringify({ ...current, ...settings }));
        }

        addTransaction(transaction) {
            const transactions = this.getTransactions();
            transactions.push({ id: Date.now().toString(), ...transaction });
            this.storage.setItem('transactions', JSON.stringify(transactions));
        }

        deleteTransaction(id) {
            const transactions = this.getTransactions();
            const filtered = transactions.filter(t => t.id !== id);
            this.storage.setItem('transactions', JSON.stringify(filtered));
        }

        addCategory(type, category) {
            const categories = this.getCategories();
            if (!categories[type]) {
                categories[type] = [];
            }
            if (!categories[type].includes(category)) {
                categories[type].push(category);
                this.storage.setItem('categories', JSON.stringify(categories));
                return true;
            }
            return false;
        }

        deleteCategory(type, category) {
            const categories = this.getCategories();
            if (categories[type]) {
                categories[type] = categories[type].filter(c => c !== category);
                this.storage.setItem('categories', JSON.stringify(categories));
                return true;
            }
            return false;
        }
    }
}