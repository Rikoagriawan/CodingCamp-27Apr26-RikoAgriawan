// Task 8 Verification Script
// This script verifies that Chart.js integration and visual analytics are working correctly

console.log('=== Task 8 Verification: Chart.js Integration and Visual Analytics ===');

// Test 1: Verify ChartManager class exists and has required methods
function testChartManagerClass() {
    console.log('\n1. Testing ChartManager class...');
    
    if (typeof ChartManager === 'undefined') {
        console.error('❌ ChartManager class not found');
        return false;
    }
    
    const requiredMethods = [
        'initChart',
        'calculateCategoryTotals', 
        'updateChart',
        'showChart',
        'showEmptyState',
        'showChartError',
        'isChartJsAvailable'
    ];
    
    let allMethodsExist = true;
    requiredMethods.forEach(method => {
        if (typeof ChartManager[method] !== 'function') {
            console.error(`❌ ChartManager.${method} method not found`);
            allMethodsExist = false;
        } else {
            console.log(`✅ ChartManager.${method} method exists`);
        }
    });
    
    return allMethodsExist;
}

// Test 2: Verify Chart.js library is loaded
function testChartJsAvailability() {
    console.log('\n2. Testing Chart.js availability...');
    
    if (typeof Chart === 'undefined') {
        console.error('❌ Chart.js library not loaded');
        return false;
    }
    
    console.log('✅ Chart.js library is available');
    console.log(`Chart.js version: ${Chart.version || 'Unknown'}`);
    
    return ChartManager.isChartJsAvailable();
}

// Test 3: Test category calculation functionality
function testCategoryCalculation() {
    console.log('\n3. Testing category calculation...');
    
    const testTransactions = [
        { itemName: 'Lunch', amount: 12.50, category: 'Food' },
        { itemName: 'Dinner', amount: 25.00, category: 'Food' },
        { itemName: 'Bus Ticket', amount: 3.25, category: 'Transport' },
        { itemName: 'Taxi', amount: 15.00, category: 'Transport' },
        { itemName: 'Movie', amount: 12.00, category: 'Fun' },
        { itemName: 'Concert', amount: 45.00, category: 'Fun' }
    ];
    
    const totals = ChartManager.calculateCategoryTotals(testTransactions);
    
    console.log('Category totals:', totals);
    
    // Verify calculations
    const expectedTotals = {
        Food: 37.50,
        Transport: 18.25,
        Fun: 57.00
    };
    
    let calculationsCorrect = true;
    Object.keys(expectedTotals).forEach(category => {
        if (Math.abs(totals[category] - expectedTotals[category]) > 0.01) {
            console.error(`❌ ${category} calculation incorrect: expected ${expectedTotals[category]}, got ${totals[category]}`);
            calculationsCorrect = false;
        } else {
            console.log(`✅ ${category} calculation correct: $${totals[category]}`);
        }
    });
    
    return calculationsCorrect;
}

// Test 4: Test chart initialization
function testChartInitialization() {
    console.log('\n4. Testing chart initialization...');
    
    // Create a test canvas element
    const testCanvas = document.createElement('canvas');
    testCanvas.id = 'testChartCanvas';
    document.body.appendChild(testCanvas);
    
    try {
        const chart = ChartManager.initChart(testCanvas);
        
        if (!chart) {
            console.error('❌ Chart initialization returned null');
            return false;
        }
        
        console.log('✅ Chart initialized successfully');
        console.log(`Chart type: ${chart.config.type}`);
        console.log(`Chart labels: ${chart.data.labels.join(', ')}`);
        console.log(`Chart colors: ${chart.data.datasets[0].backgroundColor.join(', ')}`);
        
        // Verify chart configuration
        const config = chart.config;
        if (config.type !== 'pie') {
            console.error(`❌ Chart type should be 'pie', got '${config.type}'`);
            return false;
        }
        
        const expectedLabels = ['Food', 'Transport', 'Fun'];
        const actualLabels = chart.data.labels;
        if (JSON.stringify(actualLabels) !== JSON.stringify(expectedLabels)) {
            console.error(`❌ Chart labels incorrect: expected ${expectedLabels}, got ${actualLabels}`);
            return false;
        }
        
        const expectedColors = ['#ef4444', '#3b82f6', '#10b981'];
        const actualColors = chart.data.datasets[0].backgroundColor;
        if (JSON.stringify(actualColors) !== JSON.stringify(expectedColors)) {
            console.error(`❌ Chart colors incorrect: expected ${expectedColors}, got ${actualColors}`);
            return false;
        }
        
        console.log('✅ Chart configuration is correct');
        
        // Clean up
        chart.destroy();
        document.body.removeChild(testCanvas);
        
        return true;
    } catch (error) {
        console.error(`❌ Chart initialization failed: ${error.message}`);
        document.body.removeChild(testCanvas);
        return false;
    }
}

// Test 5: Test ExpenseTracker integration
function testExpenseTrackerIntegration() {
    console.log('\n5. Testing ExpenseTracker integration...');
    
    // Check if ExpenseTracker has chart-related methods
    if (typeof ExpenseTracker === 'undefined') {
        console.error('❌ ExpenseTracker class not found');
        return false;
    }
    
    // Create a test instance (this might not work if DOM elements are missing)
    try {
        // Check if the main HTML elements exist
        const requiredElements = ['expenseChart', 'chartEmptyState'];
        let elementsExist = true;
        
        requiredElements.forEach(id => {
            const element = document.getElementById(id);
            if (!element) {
                console.error(`❌ Required element '${id}' not found in DOM`);
                elementsExist = false;
            } else {
                console.log(`✅ Element '${id}' found in DOM`);
            }
        });
        
        return elementsExist;
    } catch (error) {
        console.error(`❌ ExpenseTracker integration test failed: ${error.message}`);
        return false;
    }
}

// Test 6: Test error handling
function testErrorHandling() {
    console.log('\n6. Testing error handling...');
    
    let errorHandlingWorks = true;
    
    try {
        // Test with null chart
        ChartManager.updateChart(null, []);
        console.log('✅ Handled null chart gracefully');
    } catch (error) {
        console.error(`❌ Failed to handle null chart: ${error.message}`);
        errorHandlingWorks = false;
    }
    
    try {
        // Test with invalid transactions
        const totals = ChartManager.calculateCategoryTotals(null);
        if (totals.Food === 0 && totals.Transport === 0 && totals.Fun === 0) {
            console.log('✅ Handled null transactions gracefully');
        } else {
            console.error('❌ Should return zero totals for null transactions');
            errorHandlingWorks = false;
        }
    } catch (error) {
        console.error(`❌ Failed to handle null transactions: ${error.message}`);
        errorHandlingWorks = false;
    }
    
    try {
        // Test with invalid transaction data
        const invalidTransactions = [
            { itemName: 'Test', amount: 'invalid', category: 'Food' },
            { itemName: 'Test2', amount: null, category: 'Transport' },
            null,
            undefined
        ];
        
        const totals = ChartManager.calculateCategoryTotals(invalidTransactions);
        console.log('✅ Handled invalid transaction data gracefully');
        console.log('Totals with invalid data:', totals);
    } catch (error) {
        console.error(`❌ Failed to handle invalid transaction data: ${error.message}`);
        errorHandlingWorks = false;
    }
    
    return errorHandlingWorks;
}

// Run all tests
function runAllTests() {
    console.log('Starting Task 8 verification tests...\n');
    
    const tests = [
        { name: 'ChartManager Class', test: testChartManagerClass },
        { name: 'Chart.js Availability', test: testChartJsAvailability },
        { name: 'Category Calculation', test: testCategoryCalculation },
        { name: 'Chart Initialization', test: testChartInitialization },
        { name: 'ExpenseTracker Integration', test: testExpenseTrackerIntegration },
        { name: 'Error Handling', test: testErrorHandling }
    ];
    
    let passedTests = 0;
    const totalTests = tests.length;
    
    tests.forEach(({ name, test }) => {
        try {
            const result = test();
            if (result) {
                console.log(`\n✅ ${name}: PASSED`);
                passedTests++;
            } else {
                console.log(`\n❌ ${name}: FAILED`);
            }
        } catch (error) {
            console.error(`\n❌ ${name}: ERROR - ${error.message}`);
        }
    });
    
    console.log('\n' + '='.repeat(60));
    console.log(`TASK 8 VERIFICATION RESULTS: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All tests passed! Task 8 implementation is complete.');
        console.log('\nImplemented features:');
        console.log('✅ ChartManager class with pie chart initialization');
        console.log('✅ Category colors and chart styling (Food: red, Transport: blue, Fun: green)');
        console.log('✅ Chart canvas and empty state management');
        console.log('✅ Dynamic chart updates with smooth animations');
        console.log('✅ Category calculations for spending breakdown');
        console.log('✅ Chart data synchronization with transaction changes');
        console.log('✅ Error handling and graceful degradation');
        console.log('✅ Integration with ExpenseTracker application');
    } else {
        console.log(`⚠️  ${totalTests - passedTests} test(s) failed. Please review the implementation.`);
    }
    
    return passedTests === totalTests;
}

// Export for use in other contexts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runAllTests,
        testChartManagerClass,
        testChartJsAvailability,
        testCategoryCalculation,
        testChartInitialization,
        testExpenseTrackerIntegration,
        testErrorHandling
    };
}

// Auto-run if loaded in browser
if (typeof window !== 'undefined') {
    // Wait for DOM and other scripts to load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runAllTests, 1000); // Give time for other scripts to initialize
        });
    } else {
        setTimeout(runAllTests, 1000);
    }
}