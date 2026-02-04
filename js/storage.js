// storage.js - 本地存储管理

class StorageManager {
    constructor() {
        this.storage = localStorage;
        this.defaultCategories = {
            income: ['工资', '奖金', '投资收益', '兼职', '其他收入'],
            expense: ['餐饮', '交通', '购物', '娱乐', '医疗', '教育', '房租', '水电费', '其他支出']
        };
        this.initializeStorage();
    }

    // 初始化存储
    initializeStorage() {
        if (!this.storage.getItem('transactions')) {
            this.storage.setItem('transactions', JSON.stringify([]));
        }
        
        if (!this.storage.getItem('categories')) {
            this.storage.setItem('categories', JSON.stringify(this.defaultCategories));
        }
        
        if (!this.storage.getItem('settings')) {
            this.storage.setItem('settings', JSON.stringify({
                language: 'zh-CN',
                theme: 'light'
            }));
        }
    }

    // 获取所有交易记录
    getTransactions() {
        try {
            return JSON.parse(this.storage.getItem('transactions') || '[]');
        } catch (error) {
            console.error('Error getting transactions:', error);
            return [];
        }
    }

    // 添加交易记录
    addTransaction(transaction) {
        const transactions = this.getTransactions();
        const newTransaction = {
            id: Date.now().toString(),
            ...transaction,
            createdAt: new Date().toISOString()
        };
        transactions.push(newTransaction);
        this.storage.setItem('transactions', JSON.stringify(transactions));
        return newTransaction;
    }

    // 更新交易记录
    updateTransaction(id, updates) {
        const transactions = this.getTransactions();
        const index = transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            transactions[index] = { ...transactions[index], ...updates };
            this.storage.setItem('transactions', JSON.stringify(transactions));
            return transactions[index];
        }
        return null;
    }

    // 删除交易记录
    deleteTransaction(id) {
        const transactions = this.getTransactions();
        const filteredTransactions = transactions.filter(t => t.id !== id);
        this.storage.setItem('transactions', JSON.stringify(filteredTransactions));
        return filteredTransactions;
    }

    // 获取分类
    getCategories() {
        try {
            return JSON.parse(this.storage.getItem('categories') || JSON.stringify(this.defaultCategories));
        } catch (error) {
            console.error('Error getting categories:', error);
            return this.defaultCategories;
        }
    }

    // 添加分类
    addCategory(type, name) {
        const categories = this.getCategories();
        if (!categories[type]) {
            categories[type] = [];
        }
        if (!categories[type].includes(name)) {
            categories[type].push(name);
            this.storage.setItem('categories', JSON.stringify(categories));
            return true;
        }
        return false;
    }

    // 删除分类
    deleteCategory(type, name) {
        const categories = this.getCategories();
        if (categories[type]) {
            categories[type] = categories[type].filter(c => c !== name);
            this.storage.setItem('categories', JSON.stringify(categories));
            return true;
        }
        return false;
    }

    // 获取设置
    getSettings() {
        try {
            return JSON.parse(this.storage.getItem('settings') || JSON.stringify({
                language: 'zh-CN',
                theme: 'light'
            }));
        } catch (error) {
            console.error('Error getting settings:', error);
            return {
                language: 'zh-CN',
                theme: 'light'
            };
        }
    }

    // 更新设置
    updateSettings(settings) {
        const currentSettings = this.getSettings();
        const newSettings = { ...currentSettings, ...settings };
        this.storage.setItem('settings', JSON.stringify(newSettings));
        return newSettings;
    }

    // 按时间范围获取交易记录
    getTransactionsByPeriod(period) {
        const transactions = this.getTransactions();
        const now = new Date();
        let startDate;

        switch (period) {
            case 'day':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'quarter':
                const quarter = Math.floor(now.getMonth() / 3);
                startDate = new Date(now.getFullYear(), quarter * 3, 1);
                break;
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        }

        return transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate >= startDate;
        });
    }

    // 获取统计数据
    getStatistics(period) {
        const transactions = this.getTransactionsByPeriod(period);
        
        let totalIncome = 0;
        let totalExpense = 0;
        const categoryExpenses = {};

        transactions.forEach(transaction => {
            const amount = parseFloat(transaction.amount);
            if (transaction.type === 'income') {
                totalIncome += amount;
            } else {
                totalExpense += amount;
                if (!categoryExpenses[transaction.category]) {
                    categoryExpenses[transaction.category] = 0;
                }
                categoryExpenses[transaction.category] += amount;
            }
        });

        return {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            categoryExpenses
        };
    }

    // 导出数据
    exportData() {
        const data = {
            transactions: this.getTransactions(),
            categories: this.getCategories(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `better-life-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }

    // 清空数据
    clearData() {
        if (confirm('确定要清空所有数据吗？此操作不可恢复。')) {
            this.storage.removeItem('transactions');
            this.storage.removeItem('categories');
            this.storage.removeItem('settings');
            this.initializeStorage();
            return true;
        }
        return false;
    }

    // 导入数据
    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.transactions) {
                this.storage.setItem('transactions', JSON.stringify(data.transactions));
            }
            if (data.categories) {
                this.storage.setItem('categories', JSON.stringify(data.categories));
            }
            if (data.settings) {
                this.storage.setItem('settings', JSON.stringify(data.settings));
            }
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
}