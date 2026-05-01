// Task 7 Verification Script
// Tests UIController class and transaction display functionality

console.log('=== Task 7 Verification: Transaction Display and Management UI ===');

// Test 1: Check if UIController class exists and has required methods
function testUIControllerClass() {
    console.log('\n1. Testing UIController Class:');
    
    if (typeof UIController === 'undefined') {
        console.error('✗ UIController class not found');
        return false;
    }
    
    const requiredMethods = [
        'renderTransactionList',
        'updateBalance', 
        'formatCurrency',
        'escapeHtml',
        'showFeedback',
        'updateFormState'
    ];
    
    let allMethodsExist = true;
    requiredMethods.forEach(method => {
        if (typeof UIController[method] === 'function') {
            console.log(`  ✓ ${method} method exists`);
        } else {
            console.error(`  ✗ ${method} method missing`);
            allMethodsExist = false;
        }
    });
    
    return allMethodsExist;
}

// Test 2: Test currency formatting
function testCurrencyFormatting() {
    console.log('\n2. Testing Currency Formatting:');
    
    try {
        const testCases = [
            { input: 0, expected: '$0.00' },
            { input: 12.50, expected: '$12.50' },
            { input: 1234.56, expected: '$1,234.56' },
            { input: 0.99, expected: '$0.99' }
        ];
        
        let allPassed = true;
        testCases.forEach(test => {
            const result = UIController.formatCurrency(test.input);
            if (result === test.expected) {
                console.log(`  ✓ ${test.input} → ${result}`);
            } else {
                console.error(`  ✗ ${test.input} → ${result} (expected ${test.expected})`);
                allPassed = false;
            }
        });
        
        return allPassed;
    } catch (error) {
        console.error('  ✗ Currency formatting failed:', error.message);
        return false;
    }
}

// Test 3: Test HTML escaping
function testHtmlEscaping() {
    console.log('\n3. Testing HTML Escaping:');
    
    try {
        const testCases = [
            { input: 'Normal text', expected: 'Normal text' },
            { input: '<script>alert("xss")</script>', expected: '&lt;script&gt;alert("xss")&lt;/script&gt;' },
            { input: 'Coffee & Donuts', expected: 'Coffee &amp; Donuts' },
            { input: '"Quoted text"', expected: '"Quoted text"' }
        ];
        
        let allPassed = true;
        testCases.forEach(test => {
            const result = UIController.escapeHtml(test.input);
            if (result === test.expected) {
                console.log(`  ✓ "${test.input}" → "${result}"`);
            } else {
                console.error(`  ✗ "${test.input}" → "${result}" (expected "${test.expected}")`);
                allPassed = false;
            }
        });
        
        return allPassed;
    } catch (error) {
        console.error('  ✗ HTML escaping failed:', error.message);
        return false;
    }
}

// Test 4: Test transaction list rendering with mock data
function testTransactionListRendering() {
    console.log('\n4. Testing Transaction List Rendering:');
    
    try {
        // Create mock transactions
        const mockTransactions = [
            {
                id: 'test1',
                itemName: 'Test Coffee',
                amount: 4.50,
                category: 'Food',
                timestamp: new Date().toISOString()
            },
            {
                id: 'test2', 
                itemName: 'Bus Ticket',
                amount: 2.25,
                category: 'Transport',
                timestamp: new Date().toISOString()
            }
        ];
        
        // Mock delete callback
        const mockDeleteCallback = (id) => {
            console.log(`  Mock delete called for transaction: ${id}`);
        };
        
        // Test rendering
        UIController.renderTransactionList(mockTransactions, mockDeleteCallback);
        
        // Check if transactions were rendered
        const transactionList = document.getElementById('transactionList');
        if (transactionList) {
            const transactionItems = transactionList.querySelectorAll('.transaction-item');
            if (transactionItems.length === mockTransactions.length) {
                console.log(`  ✓ Rendered ${transactionItems.length} transaction items`);
                
                // Check if delete buttons exist
                const deleteButtons = transactionList.querySelectorAll('.delete-btn');
                if (deleteButtons.length === mockTransactions.length) {
                    console.log(`  ✓ ${deleteButtons.length} delete buttons created`);
                    return true;
                } else {
                    console.error(`  ✗ Expected ${mockTransactions.length} delete buttons, found ${deleteButtons.length}`);
                    return false;
                }
            } else {
                console.error(`  ✗ Expected ${mockTransactions.length} items, found ${transactionItems.length}`);
                return false;
            }
        } else {
            console.error('  ✗ Transaction list element not found');
            return false;
        }
    } catch (error) {
        console.error('  ✗ Transaction list rendering failed:', error.message);
        return false;
    }
}

// Test 5: Test empty state rendering
function testEmptyStateRendering() {
    console.log('\n5. Testing Empty State Rendering:');
    
    try {
        UIController.renderTransactionList([], () => {});
        
        const transactionList = document.getElementById('transactionList');
        if (transactionList) {
            const emptyState = transactionList.querySelector('.transaction-empty-state');
            if (emptyState) {
                console.log('  ✓ Empty state rendered correctly');
                return true;
            } else {
                console.error('  ✗ Empty state not found');
                return false;
            }
        } else {
            console.error('  ✗ Transaction list element not found');
            return false;
        }
    } catch (error) {
        console.error('  ✗ Empty state rendering failed:', error.message);
        return false;
    }
}

// Test 6: Test balance update
function testBalanceUpdate() {
    console.log('\n6. Testing Balance Update:');
    
    try {
        const testAmount = 123.45;
        UIController.updateBalance(testAmount);
        
        const balanceElement = document.getElementById('totalBalance');
        if (balanceElement) {
            const expectedText = '$123.45';
            if (balanceElement.textContent === expectedText) {
                console.log(`  ✓ Balance updated to ${balanceElement.textContent}`);
                return true;
            } else {
                console.error(`  ✗ Expected ${expectedText}, got ${balanceElement.textContent}`);
                return false;
            }
        } else {
            console.error('  ✗ Balance element not found');
            return false;
        }
    } catch (error) {
        console.error('  ✗ Balance update failed:', error.message);
        return false;
    }
}

// Run all tests
function runAllTests() {
    console.log('Starting Task 7 verification tests...\n');
    
    const tests = [
        testUIControllerClass,
        testCurrencyFormatting,
        testHtmlEscaping,
        testTransactionListRendering,
        testEmptyStateRendering,
        testBalanceUpdate
    ];
    
    let passedTests = 0;
    let totalTests = tests.length;
    
    tests.forEach(test => {
        if (test()) {
            passedTests++;
        }
    });
    
    console.log(`\n=== Test Results ===`);
    console.log(`Passed: ${passedTests}/${totalTests}`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All tests passed! Task 7 implementation is working correctly.');
    } else {
        console.log('❌ Some tests failed. Please check the implementation.');
    }
    
    return passedTests === totalTests;
}

// Export for use in other contexts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runAllTests };
}

// Auto-run if in browser context
if (typeof window !== 'undefined') {
    // Wait for DOM and app to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(runAllTests, 1000);
        });
    } else {
        setTimeout(runAllTests, 1000);
    }
}