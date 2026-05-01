/**
 * Task 9 Integration Verification Script
 * Tests the complete application wiring and error handling systems
 */

// Test results tracking
const testResults = {
    passed: 0,
    failed: 0,
    tests: []
};

function addTestResult(testName, passed, message = '') {
    testResults.tests.push({
        name: testName,
        passed: passed,
        message: message,
        timestamp: new Date().toISOString()
    });
    
    if (passed) {
        testResults.passed++;
        console.log(`✅ ${testName}: ${message}`);
    } else {
        testResults.failed++;
        console.error(`❌ ${testName}: ${message}`);
    }
}

function runTask9IntegrationTests() {
    console.log('\n🧪 Starting Task 9 Integration Tests...\n');
    
    // Test 1: Verify ExpenseTracker class exists and has required methods
    try {
        const tracker = new ExpenseTracker();
        
        // Check required methods for Task 9.1 (component integration)
        const requiredMethods = [
            'handleFormSubmit',
            'deleteTransaction', 
            'updateDisplay',
            'loadTransactions',
            'saveTransactions',
            'initializeApp'
        ];
        
        let allMethodsExist = true;
        const missingMethods = [];
        
        requiredMethods.forEach(method => {
            if (typeof tracker[method] !== 'function') {
                allMethodsExist = false;
                missingMethods.push(method);
            }
        });
        
        addTestResult(
            'ExpenseTracker Integration Methods',
            allMethodsExist,
            allMethodsExist ? 'All required integration methods exist' : `Missing methods: ${missingMethods.join(', ')}`
        );
        
    } catch (error) {
        addTestResult('ExpenseTracker Class Creation', false, `Error creating ExpenseTracker: ${error.message}`);
    }
    
    // Test 2: Verify error handling methods exist (Task 9.2)
    try {
        const tracker = new ExpenseTracker();
        
        const errorHandlingMethods = [
            'handleApplicationError',
            'handleStorageError',
            'showLoadingState',
            'hideLoadingState',
            'showOperationFeedback',
            'showToastNotification',
            'validateApplicationState'
        ];
        
        let allErrorMethodsExist = true;
        const missingErrorMethods = [];
        
        errorHandlingMethods.forEach(method => {
            if (typeof tracker[method] !== 'function') {
                allErrorMethodsExist = false;
                missingErrorMethods.push(method);
            }
        });
        
        addTestResult(
            'Error Handling Methods',
            allErrorMethodsExist,
            allErrorMethodsExist ? 'All error handling methods exist' : `Missing methods: ${missingErrorMethods.join(', ')}`
        );
        
    } catch (error) {
        addTestResult('Error Handling Methods Check', false, `Error checking methods: ${error.message}`);
    }
    
    // Test 3: Verify component integration workflow
    try {
        const tracker = new ExpenseTracker();
        
        // Test form submission workflow integration
        const formData = {
            itemName: 'Test Item',
            amount: '10.00',
            category: 'Food'
        };
        
        // Mock form elements for testing
        const mockForm = {
            itemName: { value: formData.itemName },
            amount: { value: formData.amount },
            category: { value: formData.category }
        };
        
        // Override getElementById for testing
        const originalGetElementById = document.getElementById;
        document.getElementById = function(id) {
            if (mockForm[id]) return mockForm[id];
            return originalGetElementById.call(document, id);
        };
        
        // Test form data retrieval
        const retrievedData = tracker.getFormData();
        const dataMatches = retrievedData.itemName === formData.itemName.trim() &&
                           retrievedData.amount === formData.amount &&
                           retrievedData.category === formData.category;
        
        // Restore original function
        document.getElementById = originalGetElementById;
        
        addTestResult(
            'Form Data Integration',
            dataMatches,
            dataMatches ? 'Form data retrieval works correctly' : 'Form data retrieval failed'
        );
        
    } catch (error) {
        addTestResult('Component Integration Test', false, `Integration test error: ${error.message}`);
    }
    
    // Test 4: Verify storage integration with error handling
    try {
        const tracker = new ExpenseTracker();
        
        // Test storage availability check
        const storageAvailable = StorageManager.isStorageAvailable();
        
        addTestResult(
            'Storage Integration',
            typeof storageAvailable === 'boolean',
            `Storage availability check works: ${storageAvailable}`
        );
        
        // Test storage error handling
        const mockErrorResult = {
            success: false,
            error: 'Test storage error',
            errorType: 'QUOTA_EXCEEDED'
        };
        
        // This should not throw an error
        tracker.handleStorageError(mockErrorResult);
        
        addTestResult(
            'Storage Error Handling',
            true,
            'Storage error handling executes without throwing'
        );
        
    } catch (error) {
        addTestResult('Storage Integration Test', false, `Storage test error: ${error.message}`);
    }
    
    // Test 5: Verify chart integration
    try {
        const tracker = new ExpenseTracker();
        
        // Check if chart manager methods are accessible
        const chartMethodsExist = typeof ChartManager.initChart === 'function' &&
                                 typeof ChartManager.updateChart === 'function' &&
                                 typeof ChartManager.calculateCategoryTotals === 'function';
        
        addTestResult(
            'Chart Integration',
            chartMethodsExist,
            chartMethodsExist ? 'Chart integration methods available' : 'Chart integration methods missing'
        );
        
        // Test chart update integration
        const mockTransactions = [
            { category: 'Food', amount: 10.50 },
            { category: 'Transport', amount: 5.25 }
        ];
        
        const categoryTotals = ChartManager.calculateCategoryTotals(mockTransactions);
        const totalsCorrect = categoryTotals.Food === 10.50 && 
                             categoryTotals.Transport === 5.25 && 
                             categoryTotals.Fun === 0;
        
        addTestResult(
            'Chart Data Integration',
            totalsCorrect,
            totalsCorrect ? 'Chart data calculation works correctly' : 'Chart data calculation failed'
        );
        
    } catch (error) {
        addTestResult('Chart Integration Test', false, `Chart test error: ${error.message}`);
    }
    
    // Test 6: Verify UI controller integration
    try {
        const uiMethodsExist = typeof UIController.renderTransactionList === 'function' &&
                              typeof UIController.updateBalance === 'function' &&
                              typeof UIController.showFeedback === 'function';
        
        addTestResult(
            'UI Controller Integration',
            uiMethodsExist,
            uiMethodsExist ? 'UI Controller methods available' : 'UI Controller methods missing'
        );
        
    } catch (error) {
        addTestResult('UI Controller Integration Test', false, `UI Controller test error: ${error.message}`);
    }
    
    // Test 7: Verify form validation integration
    try {
        const tracker = new ExpenseTracker();
        
        // Test form validator integration
        const validationMethodsExist = typeof tracker.formValidator.validateForm === 'function' &&
                                      typeof tracker.formValidator.validateField === 'function';
        
        addTestResult(
            'Form Validation Integration',
            validationMethodsExist,
            validationMethodsExist ? 'Form validation integration works' : 'Form validation integration failed'
        );
        
        // Test validation workflow
        const testFormData = {
            itemName: '',
            amount: '-5',
            category: ''
        };
        
        const validationResult = tracker.formValidator.validateForm(testFormData);
        const validationWorks = !validationResult.isValid && 
                               validationResult.errors && 
                               Object.keys(validationResult.errors).length > 0;
        
        addTestResult(
            'Validation Workflow',
            validationWorks,
            validationWorks ? 'Validation workflow correctly identifies errors' : 'Validation workflow failed'
        );
        
    } catch (error) {
        addTestResult('Form Validation Integration Test', false, `Validation test error: ${error.message}`);
    }
    
    // Test 8: Verify error recovery mechanisms
    try {
        const tracker = new ExpenseTracker();
        
        // Test application error handling
        const testError = new Error('Test application error');
        
        // This should not throw an error
        tracker.handleApplicationError(testError, 'test context', { testData: true });
        
        addTestResult(
            'Error Recovery Mechanisms',
            true,
            'Application error handling executes without throwing'
        );
        
        // Test loading state management
        tracker.showLoadingState('test operation');
        tracker.hideLoadingState();
        
        addTestResult(
            'Loading State Management',
            true,
            'Loading state management executes without errors'
        );
        
    } catch (error) {
        addTestResult('Error Recovery Test', false, `Error recovery test failed: ${error.message}`);
    }
    
    // Test 9: Verify complete application workflow
    try {
        const tracker = new ExpenseTracker();
        
        // Test that all major components can be accessed
        const componentsAccessible = tracker.appState && 
                                   tracker.formValidator && 
                                   tracker.chart !== undefined;
        
        addTestResult(
            'Complete Application Workflow',
            componentsAccessible,
            componentsAccessible ? 'All major components accessible through main class' : 'Some components not accessible'
        );
        
    } catch (error) {
        addTestResult('Complete Workflow Test', false, `Workflow test error: ${error.message}`);
    }
    
    // Print final results
    console.log('\n📊 Task 9 Integration Test Results:');
    console.log(`✅ Passed: ${testResults.passed}`);
    console.log(`❌ Failed: ${testResults.failed}`);
    console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);
    
    if (testResults.failed === 0) {
        console.log('\n🎉 All Task 9 integration tests passed!');
        console.log('✅ Task 9.1: Component integration completed successfully');
        console.log('✅ Task 9.2: Error handling and user feedback systems implemented');
    } else {
        console.log('\n⚠️  Some tests failed. Review the results above.');
    }
    
    return testResults;
}

// Auto-run tests when script loads
if (typeof window !== 'undefined') {
    // Browser environment
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
            runTask9IntegrationTests();
        }, 1000);
    });
} else {
    // Node.js environment - just export the function
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { runTask9IntegrationTests };
    }
}