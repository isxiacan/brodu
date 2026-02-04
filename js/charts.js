// charts.js - 数据可视化

class ChartManager {
    constructor() {
        this.categoryChart = null;
        this.trendChart = null;
    }

    // 初始化分类扇形图
    initCategoryChart(canvasId, data) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        if (this.categoryChart) {
            this.categoryChart.destroy();
        }

        const categories = Object.keys(data);
        const amounts = Object.values(data);
        
        // 生成颜色
        const colors = this.generateColors(categories.length);

        this.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: amounts,
                    backgroundColor: colors,
                    borderColor: colors.map(color => this.lightenColor(color, 0.2)),
                    borderWidth: 2,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ¥${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // 初始化趋势折线图
    initTrendChart(canvasId, transactions, period) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        if (this.trendChart) {
            this.trendChart.destroy();
        }

        const data = this.processTrendData(transactions, period);

        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: '收入',
                        data: data.incomeData,
                        borderColor: '#34C759',
                        backgroundColor: 'rgba(52, 199, 89, 0.1)',
                        tension: 0.3,
                        fill: true
                    },
                    {
                        label: '支出',
                        data: data.expenseData,
                        borderColor: '#FF3B30',
                        backgroundColor: 'rgba(255, 59, 48, 0.1)',
                        tension: 0.3,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '¥' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    // 处理趋势数据
    processTrendData(transactions, period) {
        const now = new Date();
        let labels = [];
        let incomeData = [];
        let expenseData = [];

        switch (period) {
            case 'day':
                // 按小时统计
                for (let i = 0; i < 24; i++) {
                    labels.push(`${i}:00`);
                    const hourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), i, 0, 0);
                    const hourEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), i + 1, 0, 0);
                    
                    let income = 0;
                    let expense = 0;
                    
                    transactions.forEach(transaction => {
                        const transDate = new Date(transaction.date + ' ' + transaction.time || '00:00');
                        if (transDate >= hourStart && transDate < hourEnd) {
                            const amount = parseFloat(transaction.amount);
                            if (transaction.type === 'income') {
                                income += amount;
                            } else {
                                expense += amount;
                            }
                        }
                    });
                    
                    incomeData.push(income);
                    expenseData.push(expense);
                }
                break;

            case 'week':
                // 按天统计
                const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
                for (let i = 6; i >= 0; i--) {
                    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
                    const dateStr = date.toISOString().split('T')[0];
                    labels.push(days[date.getDay()]);
                    
                    let income = 0;
                    let expense = 0;
                    
                    transactions.forEach(transaction => {
                        if (transaction.date === dateStr) {
                            const amount = parseFloat(transaction.amount);
                            if (transaction.type === 'income') {
                                income += amount;
                            } else {
                                expense += amount;
                            }
                        }
                    });
                    
                    incomeData.push(income);
                    expenseData.push(expense);
                }
                break;

            case 'month':
                // 按周统计
                const weeks = 4;
                for (let i = weeks - 1; i >= 0; i--) {
                    labels.push(`第${weeks - i}周`);
                    const weekStart = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
                    const weekEnd = new Date(now.getTime() - (i - 1) * 7 * 24 * 60 * 60 * 1000);
                    
                    let income = 0;
                    let expense = 0;
                    
                    transactions.forEach(transaction => {
                        const transDate = new Date(transaction.date);
                        if (transDate >= weekStart && transDate < weekEnd) {
                            const amount = parseFloat(transaction.amount);
                            if (transaction.type === 'income') {
                                income += amount;
                            } else {
                                expense += amount;
                            }
                        }
                    });
                    
                    incomeData.push(income);
                    expenseData.push(expense);
                }
                break;

            case 'quarter':
                // 按月统计
                const months = 3;
                const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
                for (let i = months - 1; i >= 0; i--) {
                    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
                    labels.push(monthNames[month.getMonth()]);
                    
                    let income = 0;
                    let expense = 0;
                    
                    transactions.forEach(transaction => {
                        const transDate = new Date(transaction.date);
                        if (transDate.getFullYear() === month.getFullYear() && transDate.getMonth() === month.getMonth()) {
                            const amount = parseFloat(transaction.amount);
                            if (transaction.type === 'income') {
                                income += amount;
                            } else {
                                expense += amount;
                            }
                        }
                    });
                    
                    incomeData.push(income);
                    expenseData.push(expense);
                }
                break;

            default:
                labels = ['今天', '昨天', '前天'];
                incomeData = [0, 0, 0];
                expenseData = [0, 0, 0];
        }

        return {
            labels,
            incomeData,
            expenseData
        };
    }

    // 生成颜色数组
    generateColors(count) {
        const baseColors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
            '#FF9F40', '#8AC440', '#FF5252', '#448AFF', '#FFAB40',
            '#66BB6A', '#EC407A', '#5C6BC0', '#26A69A', '#FF7043'
        ];
        
        const colors = [];
        for (let i = 0; i < count; i++) {
            colors.push(baseColors[i % baseColors.length]);
        }
        return colors;
    }

    // 调整颜色亮度
    lightenColor(color, amount) {
        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);

        const newR = Math.min(255, Math.round(r + (255 - r) * amount));
        const newG = Math.min(255, Math.round(g + (255 - g) * amount));
        const newB = Math.min(255, Math.round(b + (255 - b) * amount));

        return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
    }

    // 更新图表
    updateCharts(storageManager, period) {
        const transactions = storageManager.getTransactionsByPeriod(period);
        const stats = storageManager.getStatistics(period);
        
        this.initCategoryChart('category-chart', stats.categoryExpenses);
        this.initTrendChart('trend-chart', transactions, period);
    }
}