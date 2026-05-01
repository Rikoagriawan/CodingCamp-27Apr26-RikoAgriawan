# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a client-side web application built with vanilla HTML, CSS, and JavaScript that enables users to track expenses and visualize spending patterns. The system provides a clean, minimal interface for transaction input, management, and visual analytics through an interactive pie chart.

The application operates entirely in the browser using localStorage for data persistence, requiring no server infrastructure. It integrates Chart.js for visualization and follows a component-based architecture using vanilla JavaScript modules.

## Architecture

### System Architecture

The application follows a Model-View-Controller (MVC) pattern implemented in vanilla JavaScript:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     View        │    │   Controller    │    │     Model       │
│                 │    │                 │    │                 │
│ - HTML Elements │◄──►│ - Event Handlers│◄──►│ - Transaction   │
│ - DOM Updates   │    │ - Data Flow     │    │   Management    │
│ - Chart Render  │    │ - Validation    │    │ - localStorage  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Chart.js      │
                    │   Integration   │
                    └─────────────────┘
```

### Technology Stack

- **HTML5**: Semantic markup and structure
- **CSS3**: Styling with Flexbox/Grid layout
- **Vanilla JavaScript (ES6+)**: Application logic and DOM manipulation
- **Chart.js**: Pie chart visualization via CDN
- **localStorage API**: Client-side data persistence
- **No external frameworks**: Pure browser technologies only

### File Organization

```
expense-budget-visualizer/
├── index.html              # Main HTML structure
├── css/
│   └── styles.css          # Single CSS file for all styling
└── js/
    └── app.js              # Single JavaScript file for all logic
```

## Components and Interfaces

### HTML Structure

The application consists of four main sections organized in a single-page layout:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Expense & Budget Visualizer</title>
    <link rel="stylesheet" href="css/styles.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
    <div class="container">
        <!-- Balance Display Section -->
        <header class="balance-section">
            <h1>Expense Tracker</h1>
            <div class="balance-display">
                <span class="balance-label">Total Balance:</span>
                <span class="balance-amount" id="totalBalance">$0.00</span>
            </div>
        </header>

        <!-- Input Form Section -->
        <section class="input-section">
            <form id="expenseForm" class="expense-form">
                <div class="form-group">
                    <label for="itemName">Item Name</label>
                    <input type="text" id="itemName" name="itemName" required>
                </div>
                <div class="form-group">
                    <label for="amount">Amount</label>
                    <input type="number" id="amount" name="amount" step="0.01" min="0" required>
                </div>
                <div class="form-group">
                    <label for="category">Category</label>
                    <select id="category" name="category" required>
                        <option value="">Select Category</option>
                        <option value="Food">Food</option>
                        <option value="Transport">Transport</option>
                        <option value="Fun">Fun</option>
                    </select>
                </div>
                <button type="submit" id="submitBtn" disabled>Add Transaction</button>
            </form>
        </section>

        <!-- Transaction List Section -->
        <section class="transaction-section">
            <h2>Transaction History</h2>
            <div class="transaction-list" id="transactionList">
                <!-- Transactions will be dynamically inserted here -->
            </div>
        </section>

        <!-- Chart Section -->
        <section class="chart-section">
            <h2>Spending Breakdown</h2>
            <div class="chart-container">
                <canvas id="expenseChart"></canvas>
            </div>
            <div class="chart-empty-state" id="chartEmptyState">
                <p>No transactions yet. Add some expenses to see your spending breakdown!</p>
            </div>
        </section>
    </div>

    <script src="js/app.js"></script>
</body>
</html>
```

### CSS Styling Approach

The CSS follows a mobile-first, responsive design with clean minimal aesthetics:

#### Design System
- **Color Palette**: 
  - Primary: #2563eb (blue)
  - Success: #10b981 (green) 
  - Warning: #f59e0b (amber)
  - Error: #ef4444 (red)
  - Neutral: #6b7280, #f9fafb, #ffffff
- **Typography**: System font stack for optimal performance
- **Spacing**: 8px base unit with consistent scale (8, 16, 24, 32px)
- **Border Radius**: 8px for consistent rounded corners

#### Layout Strategy
```css
/* Container and Grid Layout */
.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-areas: 
        "balance balance"
        "form chart"
        "transactions chart";
    gap: 2rem;
}

/* Responsive breakpoints */
@media (max-width: 768px) {
    .container {
        grid-template-columns: 1fr;
        grid-template-areas: 
            "balance"
            "form"
            "transactions"
            "chart";
    }
}
```

#### Component Styling
- **Form Elements**: Consistent input styling with focus states
- **Transaction Items**: Card-based layout with hover effects
- **Chart Container**: Fixed aspect ratio with responsive sizing
- **Balance Display**: Prominent typography with visual hierarchy

### JavaScript Architecture

The JavaScript follows a modular approach with clear separation of concerns:

#### Core Application Structure

```javascript
// app.js - Main application file
class ExpenseTracker {
    constructor() {
        this.transactions = [];
        this.chart = null;
        this.init();
    }

    init() {
        this.loadTransactions();
        this.bindEvents();
        this.initChart();
        this.updateDisplay();
    }

    // Event binding and DOM manipulation methods
    // Transaction management methods  
    // Chart integration methods
    // localStorage methods
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ExpenseTracker();
});
```

#### Component Breakdown

**1. Transaction Manager**
```javascript
class TransactionManager {
    static addTransaction(transaction) {
        // Validate transaction data
        // Add to transactions array
        // Save to localStorage
        // Trigger UI updates
    }

    static deleteTransaction(id) {
        // Remove from transactions array
        // Update localStorage
        // Trigger UI updates
    }

    static getTransactions() {
        // Retrieve from localStorage
        // Return parsed transactions array
    }
}
```

**2. UI Controller**
```javascript
class UIController {
    static updateBalance(total) {
        // Format currency display
        // Update balance element
    }

    static renderTransactionList(transactions) {
        // Clear existing list
        // Create transaction elements
        // Bind delete event handlers
    }

    static updateFormState(isValid) {
        // Enable/disable submit button
        // Update visual feedback
    }
}
```

**3. Chart Manager**
```javascript
class ChartManager {
    static initChart(canvasElement) {
        // Initialize Chart.js pie chart
        // Set configuration options
        // Return chart instance
    }

    static updateChart(chart, transactions) {
        // Calculate category totals
        // Update chart data
        // Trigger chart refresh
    }

    static showEmptyState() {
        // Hide chart canvas
        // Show empty state message
    }
}
```

#### Data Flow Architecture

```
User Input → Form Validation → Transaction Creation → localStorage Update
     ↓
UI Updates ← Chart Update ← Balance Calculation ← Transaction List Render
```

## Data Models

### Transaction Model

```javascript
class Transaction {
    constructor(itemName, amount, category) {
        this.id = this.generateId();
        this.itemName = itemName;
        this.amount = parseFloat(amount);
        this.category = category;
        this.timestamp = new Date().toISOString();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    toJSON() {
        return {
            id: this.id,
            itemName: this.itemName,
            amount: this.amount,
            category: this.category,
            timestamp: this.timestamp
        };
    }

    static fromJSON(data) {
        const transaction = new Transaction(data.itemName, data.amount, data.category);
        transaction.id = data.id;
        transaction.timestamp = data.timestamp;
        return transaction;
    }
}
```

### Application State Model

```javascript
class AppState {
    constructor() {
        this.transactions = [];
        this.totalBalance = 0;
        this.categoryTotals = {
            Food: 0,
            Transport: 0,
            Fun: 0
        };
    }

    addTransaction(transaction) {
        this.transactions.push(transaction);
        this.recalculateTotals();
    }

    removeTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.recalculateTotals();
    }

    recalculateTotals() {
        this.totalBalance = this.transactions.reduce((sum, t) => sum + t.amount, 0);
        
        this.categoryTotals = {
            Food: 0,
            Transport: 0,
            Fun: 0
        };

        this.transactions.forEach(transaction => {
            this.categoryTotals[transaction.category] += transaction.amount;
        });
    }
}
```

### localStorage Schema

```javascript
// Storage key: 'expense-tracker-transactions'
// Storage format: JSON array of transaction objects
[
    {
        "id": "lm2n3o4p5q",
        "itemName": "Lunch",
        "amount": 12.50,
        "category": "Food",
        "timestamp": "2024-01-15T12:30:00.000Z"
    },
    {
        "id": "r6s7t8u9v0",
        "itemName": "Bus Ticket", 
        "amount": 3.25,
        "category": "Transport",
        "timestamp": "2024-01-15T08:15:00.000Z"
    }
]
```

## Chart.js Integration

### Chart Configuration

```javascript
const chartConfig = {
    type: 'pie',
    data: {
        labels: ['Food', 'Transport', 'Fun'],
        datasets: [{
            label: 'Spending by Category',
            data: [0, 0, 0], // Will be updated dynamically
            backgroundColor: [
                '#ef4444', // Red for Food
                '#3b82f6', // Blue for Transport  
                '#10b981'  // Green for Fun
            ],
            borderWidth: 2,
            borderColor: '#ffffff'
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    padding: 20,
                    usePointStyle: true
                }
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.parsed;
                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    }
                }
            }
        }
    }
};
```

### Dynamic Chart Updates

```javascript
function updateChart(transactions) {
    const categoryTotals = calculateCategoryTotals(transactions);
    
    // Update chart data
    chart.data.datasets[0].data = [
        categoryTotals.Food,
        categoryTotals.Transport, 
        categoryTotals.Fun
    ];

    // Handle empty state
    const hasData = Object.values(categoryTotals).some(total => total > 0);
    
    if (hasData) {
        document.getElementById('expenseChart').style.display = 'block';
        document.getElementById('chartEmptyState').style.display = 'none';
        chart.update('active'); // Smooth animation
    } else {
        document.getElementById('expenseChart').style.display = 'none';
        document.getElementById('chartEmptyState').style.display = 'block';
    }
}

function calculateCategoryTotals(transactions) {
    return transactions.reduce((totals, transaction) => {
        totals[transaction.category] = (totals[transaction.category] || 0) + transaction.amount;
        return totals;
    }, { Food: 0, Transport: 0, Fun: 0 });
}
```

### Chart Initialization

```javascript
function initializeChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    const chart = new Chart(ctx, chartConfig);
    
    // Initial empty state
    document.getElementById('expenseChart').style.display = 'none';
    document.getElementById('chartEmptyState').style.display = 'block';
    
    return chart;
}
```

## Error Handling

### Form Validation

```javascript
class FormValidator {
    static validateTransaction(formData) {
        const errors = [];

        // Item name validation
        if (!formData.itemName || formData.itemName.trim().length === 0) {
            errors.push('Item name is required');
        }

        // Amount validation  
        if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
            errors.push('Amount must be a positive number');
        }

        // Category validation
        const validCategories = ['Food', 'Transport', 'Fun'];
        if (!formData.category || !validCategories.includes(formData.category)) {
            errors.push('Please select a valid category');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}
```

### localStorage Error Handling

```javascript
class StorageManager {
    static saveTransactions(transactions) {
        try {
            const jsonData = JSON.stringify(transactions);
            localStorage.setItem('expense-tracker-transactions', jsonData);
            return { success: true };
        } catch (error) {
            console.error('Failed to save transactions:', error);
            return { 
                success: false, 
                error: 'Unable to save data. Storage may be full.' 
            };
        }
    }

    static loadTransactions() {
        try {
            const jsonData = localStorage.getItem('expense-tracker-transactions');
            if (!jsonData) return [];
            
            const parsed = JSON.parse(jsonData);
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Failed to load transactions:', error);
            return [];
        }
    }
}
```

### Chart Error Handling

```javascript
function handleChartError(error) {
    console.error('Chart rendering error:', error);
    
    // Show fallback message
    const chartContainer = document.querySelector('.chart-container');
    chartContainer.innerHTML = `
        <div class="chart-error">
            <p>Unable to display chart. Please refresh the page.</p>
        </div>
    `;
}
```

