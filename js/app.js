//Mode
const body = document.body;
const toggleBtn = document.getElementById('modeToggle');

// Cek preferensi mode dari localStorage
const savedMode = localStorage.getItem('theme');
if (savedMode) {
    body.classList.add(savedMode);
} else {
    body.classList.add('light-mode'); // default
}

// Fungsi toggle mode
toggleBtn.addEventListener('click', () => {
    if (body.classList.contains('light-mode')) {
            body.classList.replace('light-mode', 'dark-mode');
            localStorage.setItem('theme', 'dark-mode');
        } else {
            body.classList.replace('dark-mode', 'light-mode');
            localStorage.setItem('theme', 'light-mode');
        }
});

// Expense & Budget Visualizer JavaScript
// Main application architecture following MVC pattern

/**
 * Transaction Model - Represents a single expense transaction
 */
class Transaction {
    constructor(itemName, amount, category) {
        this.id = this.generateId();
        this.itemName = itemName;
        this.amount = parseFloat(amount);
        this.category = category;
        this.timestamp = new Date().toISOString();
    }

    /**
     * Generate unique ID for transaction
     * @returns {string} Unique identifier
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Convert transaction to JSON object
     * @returns {Object} JSON representation
     */
    toJSON() {
        return {
            id: this.id,
            itemName: this.itemName,
            amount: this.amount,
            category: this.category,
            timestamp: this.timestamp
        };
    }

    /**
     * Create Transaction instance from JSON data
     * @param {Object} data - JSON data
     * @returns {Transaction} Transaction instance
     */
    static fromJSON(data) {
        const transaction = new Transaction(data.itemName, data.amount, data.category);
        transaction.id = data.id;
        transaction.timestamp = data.timestamp;
        return transaction;
    }
}

/**
 * BrowserCompatibility - Handles cross-browser compatibility features
 */
class BrowserCompatibility {
    /**
     * Check if localStorage is available with fallback support
     * @returns {boolean} True if localStorage is available
     */
    static isLocalStorageAvailable() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            console.warn('localStorage is not available:', error);
            return false;
        }
    }

    /**
     * Get localStorage with fallback to sessionStorage or memory storage
     * @returns {Object} Storage interface
     */
    static getStorage() {
        if (this.isLocalStorageAvailable()) {
            return localStorage;
        }
        
        // Fallback to sessionStorage
        try {
            const testKey = '__session_storage_test__';
            sessionStorage.setItem(testKey, 'test');
            sessionStorage.removeItem(testKey);
            console.warn('Using sessionStorage fallback (data will not persist between sessions)');
            
            // Show user notification about storage limitation
            this.showStorageFallbackNotification('sessionStorage');
            return sessionStorage;
        } catch (error) {
            console.warn('sessionStorage is not available, using memory storage:', error);
            
            // Show user notification about memory-only storage
            this.showStorageFallbackNotification('memory');
            return this.getMemoryStorage();
        }
    }

    /**
     * Show notification about storage fallback
     * @param {string} storageType - Type of fallback storage being used
     */
    static showStorageFallbackNotification(storageType) {
        const message = storageType === 'sessionStorage' 
            ? 'Using temporary storage - data will be lost when you close the browser'
            : 'Using memory-only storage - data will be lost when you refresh the page';
            
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'storage-fallback-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">⚠️</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            .storage-fallback-notification {
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #fef3c7;
                border: 1px solid #f59e0b;
                border-radius: 8px;
                padding: 12px 16px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 10000;
                max-width: 90%;
                font-size: 14px;
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            
            .notification-icon {
                font-size: 16px;
            }
            
            .notification-message {
                flex: 1;
                color: #92400e;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 18px;
                cursor: pointer;
                color: #92400e;
                padding: 0;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .notification-close:hover {
                background: rgba(146, 64, 14, 0.1);
                border-radius: 50%;
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(notification);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 10000);
    }

    /**
     * Create in-memory storage fallback for browsers without storage support
     * @returns {Object} Memory storage interface
     */
    static getMemoryStorage() {
        const memoryStorage = {};
        
        return {
            getItem: (key) => memoryStorage[key] || null,
            setItem: (key, value) => { memoryStorage[key] = value; },
            removeItem: (key) => { delete memoryStorage[key]; },
            clear: () => { Object.keys(memoryStorage).forEach(key => delete memoryStorage[key]); },
            get length() { return Object.keys(memoryStorage).length; },
            key: (index) => Object.keys(memoryStorage)[index] || null
        };
    }

    /**
     * Check Chart.js compatibility and provide fallbacks
     * @returns {Object} Chart compatibility information
     */
    static checkChartCompatibility() {
        const compatibility = {
            isAvailable: typeof Chart !== 'undefined',
            version: null,
            features: {
                pie: false,
                animations: false,
                responsive: false
            },
            fallbackRequired: false
        };

        if (compatibility.isAvailable) {
            try {
                compatibility.version = Chart.version || 'unknown';
                
                // Test basic Chart.js features
                const testCanvas = document.createElement('canvas');
                const testCtx = testCanvas.getContext('2d');
                
                // Test pie chart support
                try {
                    const testChart = new Chart(testCtx, {
                        type: 'pie',
                        data: { labels: ['Test'], datasets: [{ data: [1] }] },
                        options: { responsive: false, animation: false }
                    });
                    compatibility.features.pie = true;
                    testChart.destroy();
                } catch (error) {
                    console.warn('Pie chart not supported:', error);
                }

                // Test animation support
                compatibility.features.animations = 'animate' in Chart.prototype || 
                                                  'update' in Chart.prototype;
                
                // Test responsive support
                compatibility.features.responsive = true; // Chart.js 3+ has responsive by default
                
            } catch (error) {
                console.warn('Chart.js feature detection failed:', error);
                compatibility.fallbackRequired = true;
            }
        } else {
            compatibility.fallbackRequired = true;
        }

        return compatibility;
    }

    /**
     * Detect browser and version for compatibility handling
     * @returns {Object} Browser information
     */
    static detectBrowser() {
        const userAgent = navigator.userAgent;
        const browser = {
            name: 'unknown',
            version: 'unknown',
            isSupported: true,
            features: {
                es6: true,
                flexbox: true,
                grid: true,
                localStorage: this.isLocalStorageAvailable(),
                intersectionObserver: 'IntersectionObserver' in window,
                requestAnimationFrame: 'requestAnimationFrame' in window,
                webGL: this.checkWebGLSupport(),
                canvas: this.checkCanvasSupport()
            },
            performance: {
                deviceMemory: navigator.deviceMemory || 'unknown',
                hardwareConcurrency: navigator.hardwareConcurrency || 'unknown',
                connection: this.getConnectionInfo()
            }
        };

        // Detect browser with more comprehensive checks
        if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) {
            browser.name = 'Chrome';
            const match = userAgent.match(/Chrome\/(\d+)/);
            browser.version = match ? match[1] : 'unknown';
            browser.isSupported = parseInt(browser.version) >= 60;
        } else if (userAgent.includes('Firefox')) {
            browser.name = 'Firefox';
            const match = userAgent.match(/Firefox\/(\d+)/);
            browser.version = match ? match[1] : 'unknown';
            browser.isSupported = parseInt(browser.version) >= 55;
        } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
            browser.name = 'Safari';
            const match = userAgent.match(/Version\/(\d+)/);
            browser.version = match ? match[1] : 'unknown';
            browser.isSupported = parseInt(browser.version) >= 11;
        } else if (userAgent.includes('Edg/')) {
            browser.name = 'Edge';
            const match = userAgent.match(/Edg\/(\d+)/);
            browser.version = match ? match[1] : 'unknown';
            browser.isSupported = parseInt(browser.version) >= 79;
        } else if (userAgent.includes('Edge/')) {
            browser.name = 'Edge Legacy';
            const match = userAgent.match(/Edge\/(\d+)/);
            browser.version = match ? match[1] : 'unknown';
            browser.isSupported = false; // Legacy Edge not supported
        } else if (userAgent.includes('Trident') || userAgent.includes('MSIE')) {
            browser.name = 'Internet Explorer';
            browser.isSupported = false;
        }

        // Test CSS features with more comprehensive checks
        if (typeof CSS !== 'undefined' && CSS.supports) {
            browser.features.flexbox = CSS.supports('display', 'flex');
            browser.features.grid = CSS.supports('display', 'grid');
            browser.features.customProperties = CSS.supports('--custom', 'property');
            browser.features.transforms3d = CSS.supports('transform', 'translateZ(0)');
        }

        // Test ES6 features more thoroughly
        try {
            // Test multiple ES6 features
            eval('const test = () => `template ${1}`; class TestClass {}; const {a} = {a:1};');
            browser.features.es6 = true;
        } catch (error) {
            browser.features.es6 = false;
            browser.isSupported = false;
        }

        // Test performance APIs
        browser.features.performanceObserver = 'PerformanceObserver' in window;
        browser.features.requestIdleCallback = 'requestIdleCallback' in window;

        return browser;
    }

    /**
     * Check WebGL support for Chart.js hardware acceleration
     * @returns {boolean} True if WebGL is supported
     */
    static checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            return !!gl;
        } catch (error) {
            return false;
        }
    }

    /**
     * Check Canvas support
     * @returns {boolean} True if Canvas is supported
     */
    static checkCanvasSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(canvas.getContext && canvas.getContext('2d'));
        } catch (error) {
            return false;
        }
    }

    /**
     * Get network connection information for performance optimization
     * @returns {Object} Connection information
     */
    static getConnectionInfo() {
        if ('connection' in navigator) {
            const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            return {
                effectiveType: connection.effectiveType || 'unknown',
                downlink: connection.downlink || 'unknown',
                rtt: connection.rtt || 'unknown',
                saveData: connection.saveData || false
            };
        }
        return {
            effectiveType: 'unknown',
            downlink: 'unknown',
            rtt: 'unknown',
            saveData: false
        };
    }

    /**
     * Apply browser-specific polyfills and fixes
     */
    static applyCompatibilityFixes() {
        const browser = this.detectBrowser();
        
        // Show browser compatibility warning if needed
        if (!browser.isSupported) {
            this.showBrowserWarning(browser);
        }

        // Apply polyfills for missing features
        this.applyPolyfills();

        // Apply browser-specific CSS fixes
        this.applyCSSFixes(browser);

        // Apply Chart.js compatibility fixes
        this.applyChartCompatibilityFixes();

        // Apply performance optimizations
        this.applyPerformanceOptimizations();

        console.log('Browser compatibility fixes applied for:', browser.name, browser.version);
    }

    /**
     * Apply Chart.js compatibility fixes for different browsers
     */
    static applyChartCompatibilityFixes() {
        // Check Chart.js compatibility
        const chartCompatibility = this.checkChartCompatibility();
        
        if (!chartCompatibility.isAvailable) {
            console.warn('Chart.js not available, implementing fallback');
            this.implementChartFallback();
            return;
        }

        // Apply Chart.js version-specific fixes
        if (chartCompatibility.version) {
            const majorVersion = parseInt(chartCompatibility.version.split('.')[0]);
            
            // Chart.js 2.x compatibility (legacy support)
            if (majorVersion === 2) {
                console.warn('Chart.js 2.x detected, applying legacy compatibility fixes');
                this.applyChartV2Fixes();
            }
            
            // Chart.js 3.x+ optimizations
            if (majorVersion >= 3) {
                this.applyChartV3Optimizations();
            }
        }

        // Browser-specific Chart.js fixes
        const browser = this.detectBrowser();
        if (browser.name === 'Safari' && parseInt(browser.version) < 14) {
            this.applySafariChartFixes();
        }
        
        if (browser.name === 'Firefox' && parseInt(browser.version) < 60) {
            this.applyFirefoxChartFixes();
        }
    }

    /**
     * Implement Chart.js fallback for unsupported browsers
     */
    static implementChartFallback() {
        // Create a simple text-based chart fallback
        const chartContainer = document.querySelector('.chart-container');
        if (chartContainer) {
            chartContainer.innerHTML = `
                <div class="chart-fallback">
                    <h3>Spending Breakdown</h3>
                    <div id="textChart" class="text-chart">
                        <p>Chart visualization not available in this browser.</p>
                        <p>Spending data will be shown as text when transactions are added.</p>
                    </div>
                </div>
            `;
            
            // Add fallback styles
            const style = document.createElement('style');
            style.textContent = `
                .chart-fallback {
                    text-align: center;
                    padding: 2rem;
                    border: 2px dashed #d1d5db;
                    border-radius: 8px;
                    background: #f9fafb;
                }
                
                .text-chart {
                    margin-top: 1rem;
                    font-family: monospace;
                    line-height: 1.6;
                }
                
                .category-bar {
                    display: flex;
                    align-items: center;
                    margin: 0.5rem 0;
                    padding: 0.5rem;
                    background: white;
                    border-radius: 4px;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                }
                
                .category-name {
                    min-width: 80px;
                    font-weight: bold;
                    text-align: left;
                }
                
                .category-amount {
                    margin-left: auto;
                    color: #2563eb;
                    font-weight: bold;
                }
                
                .category-percentage {
                    margin-left: 1rem;
                    color: #6b7280;
                    font-size: 0.875rem;
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Apply Chart.js v2 compatibility fixes
     */
    static applyChartV2Fixes() {
        // Store Chart.js v2 configuration adapter
        window.chartV2Adapter = {
            convertConfig: function(config) {
                // Convert v3+ config to v2 format
                if (config.options && config.options.plugins) {
                    // Move plugins config to root level for v2
                    if (config.options.plugins.legend) {
                        config.options.legend = config.options.plugins.legend;
                    }
                    if (config.options.plugins.tooltip) {
                        config.options.tooltips = config.options.plugins.tooltip;
                    }
                    delete config.options.plugins;
                }
                return config;
            }
        };
    }

    /**
     * Apply Chart.js v3+ optimizations
     */
    static applyChartV3Optimizations() {
        // Enable Chart.js performance optimizations for v3+
        if (window.Chart && Chart.defaults) {
            // Optimize animation performance
            Chart.defaults.animation = {
                duration: 400,
                easing: 'easeOutQuart'
            };
            
            // Optimize responsive behavior
            Chart.defaults.responsive = true;
            Chart.defaults.maintainAspectRatio = true;
            
            // Optimize interaction performance
            Chart.defaults.interaction = {
                intersect: false,
                mode: 'index'
            };
        }
    }

    /**
     * Apply Safari-specific Chart.js fixes
     */
    static applySafariChartFixes() {
        // Safari canvas rendering fixes
        const style = document.createElement('style');
        style.textContent = `
            #expenseChart {
                -webkit-transform: translateZ(0);
                transform: translateZ(0);
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Apply Firefox-specific Chart.js fixes
     */
    static applyFirefoxChartFixes() {
        // Firefox canvas performance fixes
        const style = document.createElement('style');
        style.textContent = `
            .chart-container {
                will-change: transform;
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Apply performance optimizations for large datasets
     */
    static applyPerformanceOptimizations() {
        // Enable CSS containment for better performance
        const style = document.createElement('style');
        style.textContent = `
            .transaction-list {
                contain: layout style paint;
            }
            
            .transaction-item {
                contain: layout style;
            }
            
            .chart-container {
                contain: layout;
            }
            
            /* Enable hardware acceleration */
            .transaction-item,
            .balance-amount,
            #expenseChart {
                transform: translateZ(0);
                will-change: transform;
            }
            
            /* Optimize scrolling performance */
            .transaction-list {
                -webkit-overflow-scrolling: touch;
                scroll-behavior: smooth;
            }
        `;
        document.head.appendChild(style);

        // Add intersection observer for virtual scrolling with large datasets
        this.setupVirtualScrolling();
    }

    /**
     * Setup virtual scrolling for large transaction lists
     */
    static setupVirtualScrolling() {
        // Store reference for later use
        window.virtualScrollingEnabled = true;
        
        // Virtual scrolling will be implemented in the UIController
        // This is just the setup flag
        console.log('Virtual scrolling enabled for performance optimization');
    }

    /**
     * Apply necessary polyfills for older browsers
     */
    static applyPolyfills() {
        // Polyfill for Object.assign (IE support)
        if (typeof Object.assign !== 'function') {
            Object.assign = function(target) {
                if (target == null) {
                    throw new TypeError('Cannot convert undefined or null to object');
                }
                const to = Object(target);
                for (let index = 1; index < arguments.length; index++) {
                    const nextSource = arguments[index];
                    if (nextSource != null) {
                        for (const nextKey in nextSource) {
                            if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) {
                                to[nextKey] = nextSource[nextKey];
                            }
                        }
                    }
                }
                return to;
            };
        }

        // Polyfill for Array.from (IE support)
        if (!Array.from) {
            Array.from = function(arrayLike) {
                return Array.prototype.slice.call(arrayLike);
            };
        }

        // Polyfill for String.includes (IE support)
        if (!String.prototype.includes) {
            String.prototype.includes = function(search, start) {
                if (typeof start !== 'number') {
                    start = 0;
                }
                return this.indexOf(search, start) !== -1;
            };
        }

        // Polyfill for Number.isNaN (IE support)
        if (!Number.isNaN) {
            Number.isNaN = function(value) {
                return typeof value === 'number' && isNaN(value);
            };
        }
    }

    /**
     * Apply browser-specific CSS fixes
     * @param {Object} browser - Browser information
     */
    static applyCSSFixes(browser) {
        const style = document.createElement('style');
        let css = '';

        // Safari-specific fixes
        if (browser.name === 'Safari') {
            css += `
                /* Safari flexbox fixes */
                .transaction-item {
                    -webkit-flex-shrink: 0;
                    flex-shrink: 0;
                }
                
                /* Safari scroll behavior */
                .transaction-list {
                    -webkit-overflow-scrolling: touch;
                }
                
                /* Safari input styling */
                input, select, button {
                    -webkit-appearance: none;
                    border-radius: 0;
                }
            `;
        }

        // Firefox-specific fixes
        if (browser.name === 'Firefox') {
            css += `
                /* Firefox scrollbar styling */
                .transaction-list {
                    scrollbar-width: thin;
                    scrollbar-color: var(--neutral-300) var(--neutral-100);
                }
            `;
        }

        // Edge-specific fixes
        if (browser.name === 'Edge') {
            css += `
                /* Edge grid fallbacks */
                @supports not (display: grid) {
                    .container {
                        display: flex;
                        flex-direction: column;
                    }
                }
            `;
        }

        // General fallbacks for older browsers
        if (!browser.features.grid) {
            css += `
                /* Flexbox fallback for CSS Grid */
                .container {
                    display: flex !important;
                    flex-direction: column !important;
                }
                
                @media (min-width: 768px) {
                    .container {
                        flex-direction: row !important;
                        flex-wrap: wrap !important;
                    }
                    
                    .balance-section {
                        width: 100% !important;
                    }
                    
                    .input-section,
                    .transaction-section {
                        width: 50% !important;
                    }
                    
                    .chart-section {
                        width: 50% !important;
                    }
                }
            `;
        }

        if (css) {
            style.textContent = css;
            document.head.appendChild(style);
        }
    }

    /**
     * Show browser compatibility warning
     * @param {Object} browser - Browser information
     */
    static showBrowserWarning(browser) {
        const warningDiv = document.createElement('div');
        warningDiv.className = 'browser-warning';
        warningDiv.innerHTML = `
            <div class="browser-warning-content">
                <h3>Browser Compatibility Notice</h3>
                <p>Your browser (${browser.name} ${browser.version}) may not support all features of this application.</p>
                <p>For the best experience, please use:</p>
                <ul>
                    <li>Chrome 60 or later</li>
                    <li>Firefox 55 or later</li>
                    <li>Safari 11 or later</li>
                    <li>Edge 79 or later</li>
                </ul>
                <button onclick="this.parentElement.parentElement.style.display='none'">Continue Anyway</button>
            </div>
        `;

        // Add warning styles
        const style = document.createElement('style');
        style.textContent = `
            .browser-warning {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 1rem;
            }
            
            .browser-warning-content {
                background: white;
                padding: 2rem;
                border-radius: 8px;
                max-width: 500px;
                text-align: center;
            }
            
            .browser-warning h3 {
                color: #ef4444;
                margin: 0 0 1rem 0;
            }
            
            .browser-warning ul {
                text-align: left;
                margin: 1rem 0;
            }
            
            .browser-warning button {
                background: #2563eb;
                color: white;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 4px;
                cursor: pointer;
                margin-top: 1rem;
            }
        `;

        document.head.appendChild(style);
        document.body.appendChild(warningDiv);
    }
}

/**
 * StorageManager - Handles localStorage operations with error handling and browser compatibility
 */
class StorageManager {
    static STORAGE_KEY = 'expense-tracker-transactions';

    /**
     * Save transactions to localStorage
     * @param {Array} transactions - Array of transactions to save
     * @returns {Object} Result object with success status and optional error
     */
    static saveTransactions(transactions) {
        try {
            // Validate input
            if (!Array.isArray(transactions)) {
                throw new Error('Transactions must be an array');
            }

            // Convert transactions to JSON format
            const jsonData = JSON.stringify(transactions.map(transaction => {
                if (transaction && typeof transaction.toJSON === 'function') {
                    return transaction.toJSON();
                } else if (typeof transaction === 'object') {
                    return transaction;
                } else {
                    throw new Error('Invalid transaction format');
                }
            }));

            // Check if storage quota would be exceeded
            const currentSize = this.getStorageSize();
            const newDataSize = new Blob([jsonData]).size;
            
            // Attempt to save to storage with browser compatibility
            const storage = this.getStorageInterface();
            storage.setItem(this.STORAGE_KEY, jsonData);
            
            console.log(`Transactions saved successfully. Storage used: ${(currentSize + newDataSize / 1024).toFixed(2)}KB`);
            return { success: true };

        } catch (error) {
            console.error('Failed to save transactions:', error);
            
            // Handle specific error types
            if (error.name === 'QuotaExceededError' || error.code === 22) {
                return { 
                    success: false, 
                    error: 'Storage quota exceeded. Please delete some transactions to free up space.',
                    errorType: 'QUOTA_EXCEEDED'
                };
            } else if (error.message.includes('Invalid transaction format')) {
                return {
                    success: false,
                    error: 'Invalid transaction data format.',
                    errorType: 'INVALID_FORMAT'
                };
            } else {
                return { 
                    success: false, 
                    error: 'Unable to save data. Please try again.',
                    errorType: 'UNKNOWN'
                };
            }
        }
    }

    /**
     * Load transactions from localStorage
     * @returns {Array} Array of transaction objects, empty array if none found or error occurs
     */
    static loadTransactions() {
        try {
            const storage = this.getStorageInterface();
            const jsonData = storage.getItem(this.STORAGE_KEY);
            
            // Return empty array if no data found
            if (!jsonData) {
                console.log('No saved transactions found');
                return [];
            }

            // Parse JSON data
            const parsed = JSON.parse(jsonData);
            
            // Validate parsed data is an array
            if (!Array.isArray(parsed)) {
                console.warn('Invalid transaction data format in storage, returning empty array');
                return [];
            }

            // Validate each transaction object has required properties
            const validTransactions = parsed.filter(transaction => {
                return transaction && 
                       typeof transaction === 'object' &&
                       transaction.id &&
                       transaction.itemName &&
                       typeof transaction.amount === 'number' &&
                       transaction.category &&
                       transaction.timestamp;
            });

            if (validTransactions.length !== parsed.length) {
                console.warn(`Filtered out ${parsed.length - validTransactions.length} invalid transactions`);
            }

            console.log(`Loaded ${validTransactions.length} transactions from storage`);
            return validTransactions;

        } catch (error) {
            console.error('Failed to load transactions:', error);
            
            // Handle parsing errors
            if (error instanceof SyntaxError) {
                console.error('Corrupted transaction data in storage, clearing storage');
                this.clearTransactions();
            }
            
            return [];
        }
    }

    /**
     * Clear all transactions from localStorage
     * @returns {Object} Result object with success status
     */
    static clearTransactions() {
        try {
            const storage = this.getStorageInterface();
            storage.removeItem(this.STORAGE_KEY);
            console.log('Transaction storage cleared successfully');
            return { success: true };
        } catch (error) {
            console.error('Failed to clear transaction storage:', error);
            return { 
                success: false, 
                error: 'Unable to clear storage data.' 
            };
        }
    }

    /**
     * Check if localStorage is available with browser compatibility
     * @returns {boolean} True if storage is available
     */
    static isStorageAvailable() {
        return BrowserCompatibility.isLocalStorageAvailable();
    }

    /**
     * Get storage interface with fallbacks
     * @returns {Object} Storage interface
     */
    static getStorageInterface() {
        return BrowserCompatibility.getStorage();
    }

    /**
     * Get current storage usage size in KB
     * @returns {number} Storage size in KB
     */
    static getStorageSize() {
        try {
            const storage = this.getStorageInterface();
            let totalSize = 0;
            for (let key in storage) {
                if (storage.hasOwnProperty && storage.hasOwnProperty(key)) {
                    const value = storage.getItem ? storage.getItem(key) : storage[key];
                    if (typeof value === 'string') {
                        totalSize += value.length + key.length;
                    }
                }
            }
            return totalSize / 1024; // Convert to KB
        } catch (error) {
            console.error('Failed to calculate storage size:', error);
            return 0;
        }
    }

    /**
     * Get storage information and statistics
     * @returns {Object} Storage information object
     */
    static getStorageInfo() {
        return {
            isAvailable: this.isStorageAvailable(),
            currentSize: this.getStorageSize(),
            transactionCount: this.loadTransactions().length,
            storageKey: this.STORAGE_KEY
        };
    }
}

/**
 * FormValidator - Handles form validation logic and user feedback
 */
class FormValidator {
    constructor() {
        this.validationRules = {
            itemName: {
                required: true,
                minLength: 1,
                maxLength: 100,
                pattern: /^[a-zA-Z0-9\s\-_.,!?()]+$/
            },
            amount: {
                required: true,
                min: 0.01,
                max: 999999.99,
                step: 0.01
            },
            category: {
                required: true,
                validOptions: ['Food', 'Transport', 'Fun']
            }
        };
        this.errorMessages = {
            itemName: {
                required: 'Item name is required',
                minLength: 'Item name cannot be empty',
                maxLength: 'Item name must be less than 100 characters',
                pattern: 'Item name contains invalid characters'
            },
            amount: {
                required: 'Amount is required',
                min: 'Amount must be greater than $0.00',
                max: 'Amount cannot exceed $999,999.99',
                invalid: 'Please enter a valid amount'
            },
            category: {
                required: 'Please select a category',
                invalid: 'Please select a valid category'
            }
        };
    }

    /**
     * Validate individual field
     * @param {string} fieldName - Name of the field to validate
     * @param {string} value - Value to validate
     * @returns {Object} Validation result with isValid and error message
     */
    validateField(fieldName, value) {
        const rules = this.validationRules[fieldName];
        const messages = this.errorMessages[fieldName];
        
        if (!rules) {
            return { isValid: true, error: null };
        }

        // Required validation
        if (rules.required && (!value || value.toString().trim().length === 0)) {
            return { isValid: false, error: messages.required };
        }

        // Skip other validations if field is empty and not required
        if (!value || value.toString().trim().length === 0) {
            return { isValid: true, error: null };
        }

        // Field-specific validations
        switch (fieldName) {
            case 'itemName':
                return this.validateItemName(value, rules, messages);
            case 'amount':
                return this.validateAmount(value, rules, messages);
            case 'category':
                return this.validateCategory(value, rules, messages);
            default:
                return { isValid: true, error: null };
        }
    }

    /**
     * Validate item name field
     * @param {string} value - Item name value
     * @param {Object} rules - Validation rules
     * @param {Object} messages - Error messages
     * @returns {Object} Validation result
     */
    validateItemName(value, rules, messages) {
        const trimmedValue = value.trim();

        // Length validation
        if (trimmedValue.length < rules.minLength) {
            return { isValid: false, error: messages.minLength };
        }
        if (trimmedValue.length > rules.maxLength) {
            return { isValid: false, error: messages.maxLength };
        }

        // Pattern validation
        if (rules.pattern && !rules.pattern.test(trimmedValue)) {
            return { isValid: false, error: messages.pattern };
        }

        return { isValid: true, error: null };
    }

    /**
     * Validate amount field
     * @param {string|number} value - Amount value
     * @param {Object} rules - Validation rules
     * @param {Object} messages - Error messages
     * @returns {Object} Validation result
     */
    validateAmount(value, rules, messages) {
        const numValue = parseFloat(value);

        // Check if it's a valid number
        if (isNaN(numValue)) {
            return { isValid: false, error: messages.invalid };
        }

        // Range validation
        if (numValue < rules.min) {
            return { isValid: false, error: messages.min };
        }
        if (numValue > rules.max) {
            return { isValid: false, error: messages.max };
        }

        return { isValid: true, error: null };
    }

    /**
     * Validate category field
     * @param {string} value - Category value
     * @param {Object} rules - Validation rules
     * @param {Object} messages - Error messages
     * @returns {Object} Validation result
     */
    validateCategory(value, rules, messages) {
        if (!rules.validOptions.includes(value)) {
            return { isValid: false, error: messages.invalid };
        }

        return { isValid: true, error: null };
    }

    /**
     * Validate entire form
     * @param {Object} formData - Form data to validate
     * @returns {Object} Validation result with isValid, errors object, and error array
     */
    validateForm(formData) {
        const errors = {};
        const errorList = [];
        let isValid = true;

        // Validate each field
        Object.keys(this.validationRules).forEach(fieldName => {
            const fieldValue = formData[fieldName];
            const validation = this.validateField(fieldName, fieldValue);
            
            if (!validation.isValid) {
                errors[fieldName] = validation.error;
                errorList.push(validation.error);
                isValid = false;
            }
        });

        return {
            isValid,
            errors,
            errorList
        };
    }

    /**
     * Get validation rules for a field (useful for client-side constraints)
     * @param {string} fieldName - Name of the field
     * @returns {Object} Validation rules for the field
     */
    getFieldRules(fieldName) {
        return this.validationRules[fieldName] || {};
    }

    /**
     * Check if form data has all required fields filled
     * @param {Object} formData - Form data to check
     * @returns {boolean} True if all required fields are filled
     */
    hasRequiredFields(formData) {
        return Object.keys(this.validationRules).every(fieldName => {
            const rules = this.validationRules[fieldName];
            const value = formData[fieldName];
            
            if (rules.required) {
                return value && value.toString().trim().length > 0;
            }
            return true;
        });
    }
}

/**
 * AppState Model - Manages application state and calculations
 */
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

    /**
     * Add transaction to state
     * @param {Transaction} transaction - Transaction to add
     */
    addTransaction(transaction) {
        this.transactions.push(transaction);
        this.recalculateTotals();
    }

    /**
     * Remove transaction from state by ID
     * @param {string} id - Transaction ID to remove
     */
    removeTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.recalculateTotals();
    }

    /**
     * Get all transactions
     * @returns {Array} Array of transactions
     */
    getTransactions() {
        return this.transactions;
    }

    /**
     * Load transactions from array
     * @param {Array} transactions - Array of transaction data
     */
    loadTransactions(transactions) {
        this.transactions = transactions.map(data => 
            data instanceof Transaction ? data : Transaction.fromJSON(data)
        );
        this.recalculateTotals();
    }

    /**
     * Recalculate total balance and category totals
     */
    recalculateTotals() {
        this.totalBalance = this.transactions.reduce((sum, t) => sum + t.amount, 0);
        
        // Reset category totals
        this.categoryTotals = {
            Food: 0,
            Transport: 0,
            Fun: 0
        };

        // Calculate category totals
        this.transactions.forEach(transaction => {
            if (this.categoryTotals.hasOwnProperty(transaction.category)) {
                this.categoryTotals[transaction.category] += transaction.amount;
            }
        });
    }
}

/**
 * PerformanceOptimizer - Handles performance optimizations for large datasets
 */
class PerformanceOptimizer {
    /**
     * Initialize performance monitoring and optimizations
     */
    static init() {
        this.setupPerformanceMonitoring();
        this.setupVirtualScrolling();
        this.setupDOMOptimizations();
        this.setupChartOptimizations();
    }

    /**
     * Setup performance monitoring
     */
    static setupPerformanceMonitoring() {
        // Monitor transaction list performance
        this.transactionRenderTimes = [];
        this.chartUpdateTimes = [];
        
        // Setup Performance Observer if available
        if ('PerformanceObserver' in window) {
            try {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    entries.forEach(entry => {
                        if (entry.name.includes('transaction-render')) {
                            this.transactionRenderTimes.push(entry.duration);
                        } else if (entry.name.includes('chart-update')) {
                            this.chartUpdateTimes.push(entry.duration);
                        }
                    });
                });
                observer.observe({ entryTypes: ['measure'] });
            } catch (error) {
                console.warn('Performance monitoring not available:', error);
            }
        }
    }

    /**
     * Setup virtual scrolling for large transaction lists
     */
    static setupVirtualScrolling() {
        this.virtualScrollConfig = {
            itemHeight: 100, // Estimated height of each transaction item
            bufferSize: 5,   // Number of items to render outside visible area
            enabled: false   // Will be enabled when needed
        };
    }

    /**
     * Setup DOM optimizations
     */
    static setupDOMOptimizations() {
        // Use document fragment for batch DOM operations
        this.documentFragment = document.createDocumentFragment();
        
        // Setup requestAnimationFrame for smooth updates
        this.animationFrameQueue = [];
        this.isAnimationFrameScheduled = false;
    }

    /**
     * Setup chart performance optimizations
     */
    static setupChartOptimizations() {
        this.chartUpdateQueue = [];
        this.isChartUpdateScheduled = false;
        this.lastChartUpdate = 0;
        this.chartUpdateThrottle = 100; // Minimum time between chart updates (ms)
    }

    /**
     * Optimize transaction list rendering for large datasets
     * @param {Array} transactions - Array of transactions
     * @param {HTMLElement} container - Container element
     * @param {Function} deleteCallback - Delete callback function
     * @returns {Object} Rendering performance info
     */
    static optimizeTransactionRendering(transactions, container, deleteCallback) {
        const startTime = performance.now();
        
        // Enable virtual scrolling for large datasets
        if (transactions.length > 100 && !this.virtualScrollConfig.enabled) {
            this.enableVirtualScrolling(container);
        }

        let renderResult;
        
        if (this.virtualScrollConfig.enabled && transactions.length > 50) {
            renderResult = this.renderVirtualizedTransactions(transactions, container, deleteCallback);
        } else {
            renderResult = this.renderOptimizedTransactions(transactions, container, deleteCallback);
        }

        const endTime = performance.now();
        const renderTime = endTime - startTime;
        
        // Log performance metrics
        if ('performance' in window && performance.mark) {
            performance.mark('transaction-render-start');
            performance.mark('transaction-render-end');
            performance.measure('transaction-render', 'transaction-render-start', 'transaction-render-end');
        }

        console.log(`Transaction rendering completed in ${renderTime.toFixed(2)}ms for ${transactions.length} items`);
        
        return {
            renderTime,
            itemCount: transactions.length,
            virtualScrollEnabled: this.virtualScrollConfig.enabled
        };
    }

    /**
     * Enable virtual scrolling for the transaction container
     * @param {HTMLElement} container - Transaction list container
     */
    static enableVirtualScrolling(container) {
        this.virtualScrollConfig.enabled = true;
        
        // Add virtual scroll container
        container.style.height = '400px';
        container.style.overflowY = 'auto';
        
        // Create virtual scroll viewport
        const viewport = document.createElement('div');
        viewport.className = 'virtual-scroll-viewport';
        viewport.style.position = 'relative';
        
        // Move existing content to viewport
        while (container.firstChild) {
            viewport.appendChild(container.firstChild);
        }
        container.appendChild(viewport);
        
        console.log('Virtual scrolling enabled for transaction list');
    }

    /**
     * Render virtualized transactions (only visible items)
     * @param {Array} transactions - All transactions
     * @param {HTMLElement} container - Container element
     * @param {Function} deleteCallback - Delete callback
     * @returns {Object} Render info
     */
    static renderVirtualizedTransactions(transactions, container, deleteCallback) {
        const viewport = container.querySelector('.virtual-scroll-viewport') || container;
        const scrollTop = container.scrollTop || 0;
        const containerHeight = container.clientHeight || 400;
        
        const { itemHeight, bufferSize } = this.virtualScrollConfig;
        
        // Calculate visible range
        const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - bufferSize);
        const endIndex = Math.min(
            transactions.length,
            Math.ceil((scrollTop + containerHeight) / itemHeight) + bufferSize
        );
        
        // Set total height for scrollbar
        const totalHeight = transactions.length * itemHeight;
        viewport.style.height = `${totalHeight}px`;
        
        // Clear existing items
        const existingItems = viewport.querySelectorAll('.transaction-item');
        existingItems.forEach(item => item.remove());
        
        // Render visible items
        const fragment = document.createDocumentFragment();
        
        for (let i = startIndex; i < endIndex; i++) {
            const transaction = transactions[i];
            const element = UIController.createTransactionElement(transaction, deleteCallback);
            
            // Position element absolutely
            element.style.position = 'absolute';
            element.style.top = `${i * itemHeight}px`;
            element.style.width = '100%';
            element.style.height = `${itemHeight}px`;
            
            fragment.appendChild(element);
        }
        
        viewport.appendChild(fragment);
        
        return {
            visibleItems: endIndex - startIndex,
            totalItems: transactions.length,
            startIndex,
            endIndex
        };
    }

    /**
     * Render optimized transactions using document fragments
     * @param {Array} transactions - Transactions to render
     * @param {HTMLElement} container - Container element
     * @param {Function} deleteCallback - Delete callback
     * @returns {Object} Render info
     */
    static renderOptimizedTransactions(transactions, container, deleteCallback) {
        // Use document fragment for batch DOM operations
        const fragment = document.createDocumentFragment();
        
        // Batch create elements
        transactions.forEach(transaction => {
            const element = UIController.createTransactionElement(transaction, deleteCallback);
            fragment.appendChild(element);
        });
        
        // Single DOM update
        container.innerHTML = '';
        container.appendChild(fragment);
        
        return {
            totalItems: transactions.length,
            batchRendered: true
        };
    }

    /**
     * Throttle chart updates for better performance
     * @param {Function} updateFunction - Chart update function
     * @param {Array} data - Chart data
     */
    static throttleChartUpdate(updateFunction, data) {
        const now = performance.now();
        
        // Throttle updates to prevent excessive re-rendering
        if (now - this.lastChartUpdate < this.chartUpdateThrottle) {
            // Queue the update
            this.chartUpdateQueue.push({ updateFunction, data });
            
            if (!this.isChartUpdateScheduled) {
                this.isChartUpdateScheduled = true;
                setTimeout(() => {
                    this.processChartUpdateQueue();
                }, this.chartUpdateThrottle);
            }
            return;
        }
        
        // Execute update immediately
        this.executeChartUpdate(updateFunction, data);
    }

    /**
     * Process queued chart updates
     */
    static processChartUpdateQueue() {
        if (this.chartUpdateQueue.length > 0) {
            // Execute the latest update (skip intermediate updates)
            const latestUpdate = this.chartUpdateQueue[this.chartUpdateQueue.length - 1];
            this.executeChartUpdate(latestUpdate.updateFunction, latestUpdate.data);
            this.chartUpdateQueue = [];
        }
        this.isChartUpdateScheduled = false;
    }

    /**
     * Execute chart update with performance monitoring
     * @param {Function} updateFunction - Update function
     * @param {Array} data - Chart data
     */
    static executeChartUpdate(updateFunction, data) {
        const startTime = performance.now();
        
        if ('performance' in window && performance.mark) {
            performance.mark('chart-update-start');
        }
        
        updateFunction(data);
        
        if ('performance' in window && performance.mark) {
            performance.mark('chart-update-end');
            performance.measure('chart-update', 'chart-update-start', 'chart-update-end');
        }
        
        const endTime = performance.now();
        this.lastChartUpdate = endTime;
        
        console.log(`Chart update completed in ${(endTime - startTime).toFixed(2)}ms`);
    }

    /**
     * Get performance statistics
     * @returns {Object} Performance statistics
     */
    static getPerformanceStats() {
        const avgTransactionRender = this.transactionRenderTimes.length > 0
            ? this.transactionRenderTimes.reduce((a, b) => a + b, 0) / this.transactionRenderTimes.length
            : 0;
            
        const avgChartUpdate = this.chartUpdateTimes.length > 0
            ? this.chartUpdateTimes.reduce((a, b) => a + b, 0) / this.chartUpdateTimes.length
            : 0;

        return {
            averageTransactionRenderTime: avgTransactionRender.toFixed(2),
            averageChartUpdateTime: avgChartUpdate.toFixed(2),
            virtualScrollEnabled: this.virtualScrollConfig.enabled,
            totalTransactionRenders: this.transactionRenderTimes.length,
            totalChartUpdates: this.chartUpdateTimes.length
        };
    }

    /**
     * Optimize DOM operations using requestAnimationFrame
     * @param {Function} operation - DOM operation to perform
     */
    static scheduleOptimizedDOMUpdate(operation) {
        this.animationFrameQueue.push(operation);
        
        if (!this.isAnimationFrameScheduled) {
            this.isAnimationFrameScheduled = true;
            requestAnimationFrame(() => {
                this.processDOMUpdateQueue();
            });
        }
    }

    /**
     * Process queued DOM updates
     */
    static processDOMUpdateQueue() {
        // Execute all queued operations in a single frame
        this.animationFrameQueue.forEach(operation => {
            try {
                operation();
            } catch (error) {
                console.error('Error in scheduled DOM operation:', error);
            }
        });
        
        this.animationFrameQueue = [];
        this.isAnimationFrameScheduled = false;
    }
}
class UIController {
    /**
     * Render transaction list with dynamic HTML generation
     * @param {Array} transactions - Array of transactions to display
     * @param {Function} deleteCallback - Callback function for transaction deletion
     * @param {string} newTransactionId - ID of newly added transaction for animation
     */
    static renderTransactionList(transactions, deleteCallback, newTransactionId = null) {
        const transactionList = document.getElementById('transactionList');
        if (!transactionList) {
            console.error('Transaction list element not found');
            return;
        }

        // Handle empty state
        if (!transactions || transactions.length === 0) {
            transactionList.innerHTML = `
                <div class="transaction-empty-state">
                    <p>No transactions yet. Add your first expense above!</p>
                </div>
            `;
            return;
        }

        // Use performance optimization for large datasets
        if (transactions.length > 50) {
            const renderInfo = PerformanceOptimizer.optimizeTransactionRendering(
                transactions, 
                transactionList, 
                deleteCallback
            );
            
            console.log('Optimized rendering completed:', renderInfo);
            
            // Setup scroll listener for virtual scrolling
            if (renderInfo.virtualScrollEnabled) {
                this.setupVirtualScrollListener(transactionList, transactions, deleteCallback);
            }
            
            this.updateScrollBehavior(transactionList, transactions.length);
            return;
        }

        // Standard rendering for smaller datasets
        // If we're adding a new transaction, just append it for better performance
        if (newTransactionId && transactions.length > 0) {
            const newTransaction = transactions.find(t => t.id === newTransactionId);
            if (newTransaction) {
                // Remove empty state if it exists
                const emptyState = transactionList.querySelector('.transaction-empty-state');
                if (emptyState) {
                    transactionList.innerHTML = '';
                }
                
                // Create and append new transaction element
                const transactionKomp = UIController.createTransactionElement(newTransaction, deleteCallback, true);
                transactionList.appendChild(transactionKomp);
                
                // Update scroll behavior
                UIController.updateScrollBehavior(transactionList, transactions.length);
                return;
            }
        }

        // Full re-render for other cases using optimized batch rendering
        PerformanceOptimizer.scheduleOptimizedDOMUpdate(() => {
            const renderInfo = PerformanceOptimizer.renderOptimizedTransactions(
                transactions,
                transactionList,
                deleteCallback
            );
            
            // Add scroll behavior and enhancements
            UIController.updateScrollBehavior(transactionList, transactions.length);
        });
    }

    /**
     * Setup virtual scroll listener for large datasets
     * @param {HTMLElement} container - Transaction list container
     * @param {Array} transactions - All transactions
     * @param {Function} deleteCallback - Delete callback function
     */
    static setupVirtualScrollListener(container, transactions, deleteCallback) {
        let scrollTimeout;
        
        const handleScroll = () => {
            // Debounce scroll events for better performance
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                PerformanceOptimizer.renderVirtualizedTransactions(
                    transactions,
                    container,
                    deleteCallback
                );
            }, 16); // ~60fps
        };
        
        // Remove existing listener to prevent duplicates
        container.removeEventListener('scroll', container._virtualScrollHandler);
        
        // Add new listener
        container._virtualScrollHandler = handleScroll;
        container.addEventListener('scroll', handleScroll, { passive: true });
    }

    /**
     * Create individual transaction element
     * @param {Transaction} transaction - Transaction object
     * @param {Function} deleteCallback - Callback function for deletion
     * @param {boolean} isNew - Whether this is a newly added transaction
     * @returns {HTMLElement} Transaction element
     */
    static createTransactionElement(transaction, deleteCallback, isNew = false) {
        const transactionDiv = document.createElement('div');
        transactionDiv.className = 'transaction-item';
        transactionDiv.setAttribute('data-transaction-id', transaction.id);
        
        // Add new transaction animation class
        if (isNew) {
            transactionDiv.classList.add('transaction-new');
        }

        // Format transaction date for display
        const date = new Date(transaction.timestamp);
        const formattedDate = date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Create transaction HTML
        transactionDiv.innerHTML = `
            <div class="transaction-content">
                <div class="transaction-main">
                    <div class="transaction-info">
                        <h4 class="transaction-name">${UIController.escapeHtml(transaction.itemName)}</h4>
                        <div class="transaction-meta">
                            <span class="transaction-category category-${transaction.category.toLowerCase()}">${transaction.category}</span>
                            <span class="transaction-date">${formattedDate}</span>
                        </div>
                    </div>
                    <div class="transaction-amount">
                        ${UIController.formatCurrency(transaction.amount)}
                    </div>
                </div>
                <div class="transaction-actions">
                    <button class="delete-btn" type="button" title="Delete transaction" aria-label="Delete ${UIController.escapeHtml(transaction.itemName)} transaction">
                        <span class="delete-icon">×</span>
                    </button>
                </div>
            </div>
        `;

        // Add delete event handler
        const deleteBtn = transactionDiv.querySelector('.delete-btn');
        if (deleteBtn && deleteCallback) {
            deleteBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                UIController.handleTransactionDelete(transaction, deleteCallback, transactionDiv);
            });
        }

        // Add hover effects and animations
        UIController.addTransactionInteractions(transactionDiv);

        return transactionDiv;
    }

    /**
     * Handle transaction deletion with confirmation and animation
     * @param {Transaction} transaction - Transaction to delete
     * @param {Function} deleteCallback - Callback function
     * @param {HTMLElement} element - Transaction element
     */
    static handleTransactionDelete(transaction, deleteCallback, element) {
        // Add confirmation for better UX
        const confirmDelete = confirm(`Delete "${transaction.itemName}" (${UIController.formatCurrency(transaction.amount)})?`);
        
        if (confirmDelete) {
            // Add deletion animation
            element.classList.add('transaction-deleting');
            
            // Wait for animation then remove
            setTimeout(() => {
                deleteCallback(transaction.id);
            }, 300);
        }
    }

    /**
     * Add interactive behaviors to transaction element
     * @param {HTMLElement} element - Transaction element
     */
    static addTransactionInteractions(element) {
        // Add hover effect (desktop only)
        if (!('ontouchstart' in window)) {
            element.addEventListener('mouseenter', () => {
                element.classList.add('transaction-hover');
            });

            element.addEventListener('mouseleave', () => {
                element.classList.remove('transaction-hover');
            });
        }

        // Add click feedback with better touch support
        const addClickFeedback = (e) => {
            if (!e.target.closest('.delete-btn')) {
                element.classList.add('transaction-clicked');
                setTimeout(() => {
                    element.classList.remove('transaction-clicked');
                }, 150);
            }
        };

        element.addEventListener('click', addClickFeedback);
        element.addEventListener('touchstart', addClickFeedback, { passive: true });

        // Add keyboard navigation support
        element.setAttribute('tabindex', '0');
        element.setAttribute('role', 'listitem');
        
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                addClickFeedback(e);
            }
            // Delete with Delete key
            if (e.key === 'Delete') {
                const deleteBtn = element.querySelector('.delete-btn');
                if (deleteBtn) {
                    deleteBtn.click();
                }
            }
        });

        // Add focus styles
        element.addEventListener('focus', () => {
            element.style.outline = `2px solid var(--primary-color)`;
            element.style.outlineOffset = '2px';
        });

        element.addEventListener('blur', () => {
            element.style.outline = 'none';
        });
    }

    /**
     * Update balance display with currency formatting
     * @param {number} totalBalance - Total balance amount
     */
    static updateBalance(totalBalance) {
        const balanceElement = document.getElementById('totalBalance');
        if (balanceElement) {
            const formattedBalance = UIController.formatCurrency(totalBalance);
            balanceElement.textContent = formattedBalance;

            // Add visual feedback for balance changes
            balanceElement.classList.add('balance-updated');
            setTimeout(() => {
                balanceElement.classList.remove('balance-updated');
            }, 500);
        }
    }

    /**
     * Update scroll behavior for transaction list
     * @param {HTMLElement} container - Transaction list container
     * @param {number} transactionCount - Number of transactions
     */
    static updateScrollBehavior(container, transactionCount) {
        // Add smooth scroll behavior
        container.classList.add('smooth-scroll');
        
        // Update scroll indicators based on scroll position
        UIController.updateScrollIndicators(container);
        
        // Add scroll event listener for dynamic indicators
        container.addEventListener('scroll', () => {
            UIController.updateScrollIndicators(container);
        });
        
        // Smooth scroll to bottom when new transaction is added
        if (transactionCount > 0) {
            setTimeout(() => {
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: 'smooth'
                });
            }, 100);
        }
        
        // Add scroll-to-top button if needed
        UIController.manageScrollToTopButton(container);
    }

    /**
     * Update scroll indicators based on scroll position
     * @param {HTMLElement} container - Scrollable container
     */
    static updateScrollIndicators(container) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isScrolledFromTop = scrollTop > 10;
        const isScrolledFromBottom = scrollTop < scrollHeight - clientHeight - 10;
        
        // Toggle scroll indicator classes
        container.classList.toggle('has-scroll-top', isScrolledFromTop);
        container.classList.toggle('has-scroll-bottom', isScrolledFromBottom && scrollHeight > clientHeight);
    }

    /**
     * Manage scroll-to-top button visibility and functionality
     * @param {HTMLElement} container - Transaction list container
     */
    static manageScrollToTopButton(container) {
        // Find or create scroll-to-top button
        let scrollButton = container.parentElement.querySelector('.scroll-to-top');
        
        if (!scrollButton) {
            scrollButton = document.createElement('button');
            scrollButton.className = 'scroll-to-top';
            scrollButton.innerHTML = '↑';
            scrollButton.title = 'Scroll to top';
            scrollButton.setAttribute('aria-label', 'Scroll to top of transaction list');
            
            // Add to transaction section
            const transactionSection = container.closest('.transaction-section');
            if (transactionSection) {
                transactionSection.style.position = 'relative';
                transactionSection.appendChild(scrollButton);
            }
            
            // Add click handler
            scrollButton.addEventListener('click', () => {
                container.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }
        
        // Update button visibility based on scroll position
        const updateButtonVisibility = () => {
            const shouldShow = container.scrollTop > 100 && container.scrollHeight > container.clientHeight;
            scrollButton.classList.toggle('visible', shouldShow);
        };
        
        // Initial check
        updateButtonVisibility();
        
        // Update on scroll
        container.addEventListener('scroll', updateButtonVisibility);
    }

    /**
     * Format number as currency
     * @param {number} amount - Amount to format
     * @returns {string} Formatted currency string
     */
    static formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(amount);
    }

    /**
     * Escape HTML to prevent XSS attacks
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    static escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Show loading state for transaction list
     */
    static showTransactionListLoading() {
        const transactionList = document.getElementById('transactionList');
        if (transactionList) {
            transactionList.innerHTML = `
                <div class="transaction-loading">
                    <p>Loading transactions...</p>
                </div>
            `;
        }
    }

    /**
     * Update form state based on validation
     * @param {boolean} isValid - Whether form is valid
     */
    static updateFormState(isValid) {
        const submitBtn = document.getElementById('submitBtn');
        if (submitBtn) {
            submitBtn.disabled = !isValid;
            
            if (isValid) {
                submitBtn.classList.remove('btn-disabled');
                submitBtn.classList.add('btn-enabled');
            } else {
                submitBtn.classList.add('btn-disabled');
                submitBtn.classList.remove('btn-enabled');
            }
        }
    }

    /**
     * Provide visual feedback for user actions
     * @param {string} message - Feedback message
     * @param {string} type - Type of feedback ('success', 'error', 'info')
     */
    static showFeedback(message, type = 'info') {
        // Create or get feedback element
        let feedbackElement = document.getElementById('uiFeedback');
        if (!feedbackElement) {
            feedbackElement = document.createElement('div');
            feedbackElement.id = 'uiFeedback';
            feedbackElement.className = 'ui-feedback';
            
            // Insert at top of container
            const container = document.querySelector('.container');
            if (container) {
                container.insertBefore(feedbackElement, container.firstChild);
            }
        }

        // Set message and type
        feedbackElement.textContent = message;
        feedbackElement.className = `ui-feedback ui-feedback-${type} ui-feedback-visible`;

        // Auto-hide after delay
        setTimeout(() => {
            feedbackElement.classList.remove('ui-feedback-visible');
        }, 3000);
    }
}

/**
 * ChartManager - Handles Chart.js integration and visual analytics
 */
class ChartManager {
    /**
     * Initialize Chart.js pie chart with configuration options
     * @param {HTMLCanvasElement} canvasElement - Chart canvas element
     * @returns {Chart} Chart.js instance
     */
    static initChart(canvasElement) {
        if (!canvasElement) {
            console.error('Chart canvas element not found');
            return null;
        }

        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            console.error('Chart.js library not loaded');
            return null;
        }

        const ctx = canvasElement.getContext('2d');
        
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
                    borderColor: '#ffffff',
                    hoverBorderWidth: 3,
                    hoverOffset: 4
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
                            usePointStyle: true,
                            font: {
                                size: 14
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                
                                if (total === 0) return `${label}: $0.00 (0%)`;
                                
                                const percentage = ((value / total) * 100).toFixed(1);
                                const formattedValue = new Intl.NumberFormat('en-US', {
                                    style: 'currency',
                                    currency: 'USD'
                                }).format(value);
                                
                                return `${label}: ${formattedValue} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 800,
                    easing: 'easeOutQuart'
                }
            }
        };

        try {
            const chart = new Chart(ctx, chartConfig);
            console.log('Chart initialized successfully');
            return chart;
        } catch (error) {
            console.error('Failed to initialize chart:', error);
            ChartManager.showChartError();
            return null;
        }
    }

    /**
     * Calculate category totals from transactions
     * @param {Array} transactions - Array of transaction objects
     * @returns {Object} Category totals object
     */
    static calculateCategoryTotals(transactions) {
        const totals = {
            Food: 0,
            Transport: 0,
            Fun: 0
        };

        if (!Array.isArray(transactions)) {
            console.warn('Invalid transactions array provided to calculateCategoryTotals');
            return totals;
        }

        transactions.forEach(transaction => {
            if (transaction && transaction.category && transaction.amount) {
                if (totals.hasOwnProperty(transaction.category)) {
                    totals[transaction.category] += parseFloat(transaction.amount) || 0;
                }
            }
        });

        return totals;
    }

    /**
     * Update chart with new transaction data
     * @param {Chart} chart - Chart.js instance
     * @param {Array} transactions - Array of transactions
     */
    static updateChart(chart, transactions) {
        if (!chart) {
            console.warn('Chart instance not available for update');
            return;
        }

        // Use performance optimization for chart updates
        PerformanceOptimizer.throttleChartUpdate(() => {
            try {
                const categoryTotals = ChartManager.calculateCategoryTotals(transactions);
                
                // Update chart data
                chart.data.datasets[0].data = [
                    categoryTotals.Food,
                    categoryTotals.Transport,
                    categoryTotals.Fun
                ];

                // Check if we have any data
                const hasData = Object.values(categoryTotals).some(total => total > 0);
                
                if (hasData) {
                    ChartManager.showChart();
                    
                    // Optimize chart update based on dataset size
                    const updateMode = transactions.length > 100 ? 'none' : 'active';
                    chart.update(updateMode);
                    
                    console.log('Chart updated with data:', categoryTotals);
                } else {
                    ChartManager.showEmptyState();
                    console.log('Chart showing empty state - no transaction data');
                }
            } catch (error) {
                console.error('Error updating chart:', error);
                ChartManager.showChartError();
            }
        }, transactions);
    }

    /**
     * Show chart canvas and hide empty state
     */
    static showChart() {
        const chartCanvas = document.getElementById('expenseChart');
        const emptyState = document.getElementById('chartEmptyState');
        
        if (chartCanvas) {
            chartCanvas.style.display = 'block';
        }
        
        if (emptyState) {
            emptyState.style.display = 'none';
        }
    }

    /**
     * Hide chart canvas and show empty state
     */
    static showEmptyState() {
        const chartCanvas = document.getElementById('expenseChart');
        const emptyState = document.getElementById('chartEmptyState');
        
        if (chartCanvas) {
            chartCanvas.style.display = 'none';
        }
        
        if (emptyState) {
            emptyState.style.display = 'block';
        }
    }

    /**
     * Show chart error state
     */
    static showChartError() {
        const chartContainer = document.querySelector('.chart-container');
        const emptyState = document.getElementById('chartEmptyState');
        
        if (emptyState) {
            emptyState.innerHTML = `
                <div class="chart-error">
                    <p>Unable to display chart. Please refresh the page.</p>
                </div>
            `;
            emptyState.style.display = 'block';
        }
        
        const chartCanvas = document.getElementById('expenseChart');
        if (chartCanvas) {
            chartCanvas.style.display = 'none';
        }
    }

    /**
     * Update text-based chart fallback for browsers without Chart.js support
     * @param {Array} transactions - Array of transactions
     */
    static updateTextChart(transactions) {
        const textChart = document.getElementById('textChart');
        if (!textChart) return;

        const categoryTotals = this.calculateCategoryTotals(transactions);
        const total = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

        if (total === 0) {
            textChart.innerHTML = '<p>No transactions yet. Add some expenses to see your spending breakdown!</p>';
            return;
        }

        // Create text-based chart representation
        let chartHTML = '<div class="text-chart-data">';
        
        Object.entries(categoryTotals).forEach(([category, amount]) => {
            if (amount > 0) {
                const percentage = ((amount / total) * 100).toFixed(1);
                const formattedAmount = new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR'
                }).format(amount);
                
                chartHTML += `
                    <div class="category-bar">
                        <span class="category-name">${category}:</span>
                        <span class="category-amount">${formattedAmount}</span>
                        <span class="category-percentage">(${percentage}%)</span>
                    </div>
                `;
            }
        });
        
        const totalFormatted = new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'id-ID'
        }).format(total);
        
        chartHTML += `
            <div class="category-bar total-bar" style="border-top: 2px solid #d1d5db; margin-top: 1rem; padding-top: 0.5rem; font-weight: bold;">
                <span class="category-name">Total:</span>
                <span class="category-amount">${totalFormatted}</span>
                <span class="category-percentage">(100%)</span>
            </div>
        `;
        
        chartHTML += '</div>';
        textChart.innerHTML = chartHTML;
    }

    /**
     * Destroy chart instance safely
     * @param {Chart} chart - Chart.js instance to destroy
     */
    static destroyChart(chart) {
        if (chart && typeof chart.destroy === 'function') {
            try {
                chart.destroy();
                console.log('Chart destroyed successfully');
            } catch (error) {
                console.error('Error destroying chart:', error);
            }
        }
    }

    /**
     * Check if Chart.js is available
     * @returns {boolean} True if Chart.js is loaded
     */
    static isChartJsAvailable() {
        return typeof Chart !== 'undefined';
    }
}

/**
 * ExpenseTracker - Main application class (Controller)
 */
class ExpenseTracker {
    constructor() {
        this.appState = new AppState();
        this.formValidator = new FormValidator();
        this.chart = null;
        this.init();
    }

    /**
     * Initialize application
     */
    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeApp());
        } else {
            this.initializeApp();
        }
    }

    /**
     * Initialize application components
     */
    initializeApp() {
        try {
            // Show initial loading state
            this.showLoadingState('initializing application');
            
            // Apply browser compatibility fixes first
            BrowserCompatibility.applyCompatibilityFixes();
            
            // Initialize performance optimizations
            PerformanceOptimizer.init();
            
            // Validate application state first
            const isStateValid = this.validateApplicationState();
            
            if (!isStateValid) {
                console.warn('Application state validation failed, but continuing initialization');
            }

            // Load transactions with error handling
            this.loadTransactions();
            
            // Bind events with error handling
            this.bindEvents();
            
            // Setup form validation with error handling
            this.setupFormValidation();
            
            // Initialize chart with error handling
            this.initChart();
            
            // Update display with error handling
            this.updateDisplay();
            
            // Hide loading state
            this.hideLoadingState();
            
            // Show success feedback
            this.showOperationFeedback('Application loaded successfully', 'success', 2000);
            
            // Log performance statistics
            const perfStats = PerformanceOptimizer.getPerformanceStats();
            console.log('ExpenseTracker initialized successfully with performance stats:', perfStats);
            
        } catch (error) {
            // Hide loading state on error
            this.hideLoadingState();
            
            // Handle initialization error
            this.handleApplicationError(error, 'application initialization');
            
            // Show fallback UI or error state
            this.showInitializationError();
        }
    }

    /**
     * Show initialization error state
     */
    showInitializationError() {
        const container = document.querySelector('.container');
        if (container) {
            // Create error state UI
            const errorStateHTML = `
                <div class="initialization-error">
                    <h2>Application Error</h2>
                    <p>The expense tracker failed to initialize properly.</p>
                    <div class="error-actions">
                        <button onclick="window.location.reload()" class="retry-btn">
                            Refresh Page
                        </button>
                        <button onclick="localStorage.clear(); window.location.reload()" class="clear-data-btn">
                            Clear Data & Refresh
                        </button>
                    </div>
                    <details class="error-details">
                        <summary>Technical Details</summary>
                        <p>Check the browser console for more information.</p>
                        <p>This may be caused by:</p>
                        <ul>
                            <li>Corrupted browser storage</li>
                            <li>Missing required libraries</li>
                            <li>Browser compatibility issues</li>
                        </ul>
                    </details>
                </div>
            `;
            
            // Show error state
            container.innerHTML = errorStateHTML;
        }
    }

    /**
     * Initialize Chart.js pie chart
     */
    initChart() {
        const chartCanvas = document.getElementById('expenseChart');
        
        if (!chartCanvas) {
            console.error('Chart canvas element not found');
            return;
        }

        // Check if Chart.js is available
        if (!ChartManager.isChartJsAvailable()) {
            console.error('Chart.js library not loaded');
            ChartManager.showChartError();
            return;
        }

        // Initialize chart
        this.chart = ChartManager.initChart(chartCanvas);
        
        if (this.chart) {
            // Initial empty state
            ChartManager.showEmptyState();
            console.log('Chart initialization completed');
        } else {
            console.error('Failed to initialize chart');
            ChartManager.showChartError();
        }
    }

    /**
     * Update chart display with current transactions
     */
    updateChart() {
        const transactions = this.appState.getTransactions();
        
        if (this.chart) {
            ChartManager.updateChart(this.chart, transactions);
        } else {
            // Fallback to text chart if Chart.js is not available
            ChartManager.updateTextChart(transactions);
        }
    }

    /**
     * Set up form validation and error display elements
     */
    setupFormValidation() {
        // Create error display elements for each form field
        const formFields = ['itemName', 'amount', 'category'];
        
        formFields.forEach(fieldName => {
            const field = document.getElementById(fieldName);
            if (field) {
                // Create error display element
                const errorElement = document.createElement('div');
                errorElement.className = 'field-error';
                errorElement.id = `${fieldName}Error`;
                errorElement.style.display = 'none';
                
                // Insert error element after the field
                field.parentNode.insertBefore(errorElement, field.nextSibling);
                
                // Add validation classes to form group
                field.parentNode.classList.add('form-group-validation');
            }
        });

        // Initial form validation
        this.validateFormRealTime();
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Form submission event
        const form = document.getElementById('expenseForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Real-time form validation events
        const inputs = ['itemName', 'amount', 'category'];
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                // Validate on input (real-time)
                input.addEventListener('input', () => this.validateFormRealTime());
                // Validate on change (for select elements)
                input.addEventListener('change', () => this.validateFormRealTime());
                // Validate on blur (when user leaves field)
                input.addEventListener('blur', () => this.validateFieldRealTime(inputId));
                // Clear error on focus
                input.addEventListener('focus', () => this.clearFieldError(inputId));
            }
        });
    }

    /**
     * Handle form submission with enhanced validation and workflow
     * @param {Event} event - Form submit event
     */
    handleFormSubmit(event) {
        event.preventDefault();
        
        // Show loading state
        this.showLoadingState('saving transaction');
        
        // Disable submit button to prevent double submission
        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Adding...';
        }

        try {
            const formData = this.getFormData();
            const validation = this.formValidator.validateForm(formData);
            
            if (validation.isValid) {
                // Create and add transaction
                const transaction = new Transaction(formData.itemName, formData.amount, formData.category);
                this.appState.addTransaction(transaction);
                
                // Save to localStorage with error handling
                const saveResult = this.saveTransactions();
                if (saveResult.success) {
                    // Success workflow
                    this.clearForm();
                    this.updateBalance();
                    this.updateTransactionList(transaction.id); // Pass transaction ID for animation
                    this.updateChart(); // Update chart with new transaction
                    
                    // Show success feedback
                    const successMessage = `Transaction "${transaction.itemName}" added successfully! Amount: ${this.formatCurrency(transaction.amount)}`;
                    this.showSuccessMessage(successMessage);
                    this.showOperationFeedback(successMessage, 'success', 3000);
                    
                    // Log successful transaction for debugging
                    console.log('Transaction added successfully:', transaction.toJSON());
                } else {
                    // Handle save error
                    const errorMessage = `Failed to save transaction: ${saveResult.error}`;
                    this.showErrorMessage(errorMessage);
                    this.showOperationFeedback('Transaction could not be saved', 'error', 5000);
                    
                    // Remove the transaction from state since it couldn't be saved
                    this.appState.removeTransaction(transaction.id);
                }
            } else {
                // Handle validation errors
                this.displayValidationErrors(validation.errors);
                this.showErrorMessage('Please fix the errors below and try again.');
                this.showOperationFeedback('Please check your input and try again', 'warning', 4000);
                
                // Focus on first invalid field
                this.focusFirstInvalidField(validation.errors);
            }
        } catch (error) {
            console.error('Error during form submission:', error);
            this.handleApplicationError(error, 'form submission', { formData: this.getFormData() });
            this.showErrorMessage('An unexpected error occurred. Please try again.');
            this.showOperationFeedback('Transaction submission failed', 'error', 5000);
        } finally {
            // Hide loading state
            this.hideLoadingState();
            
            // Re-enable submit button
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                
                // Re-validate form to update button state
                setTimeout(() => this.validateFormRealTime(), 100);
            }
        }
    }

    /**
     * Focus on the first invalid field for better user experience
     * @param {Object} errors - Validation errors object
     */
    focusFirstInvalidField(errors) {
        const fieldOrder = ['itemName', 'amount', 'category'];
        
        for (const fieldName of fieldOrder) {
            if (errors[fieldName]) {
                const field = document.getElementById(fieldName);
                if (field) {
                    field.focus();
                    break;
                }
            }
        }
    }

    /**
     * Get current form data
     * @returns {Object} Form data object
     */
    getFormData() {
        return {
            itemName: document.getElementById('itemName').value.trim(),
            amount: document.getElementById('amount').value,
            category: document.getElementById('category').value
        };
    }

    /**
     * Validate form in real-time and update submit button state
     */
    validateFormRealTime() {
        const formData = this.getFormData();
        const validation = this.formValidator.validateForm(formData);
        const submitBtn = document.getElementById('submitBtn');
        
        if (submitBtn) {
            // Enable/disable submit button based on validation
            submitBtn.disabled = !validation.isValid;
            
            // Update button visual state
            if (validation.isValid) {
                submitBtn.classList.remove('btn-disabled');
                submitBtn.classList.add('btn-enabled');
            } else {
                submitBtn.classList.add('btn-disabled');
                submitBtn.classList.remove('btn-enabled');
            }
        }

        // Update form visual state
        const form = document.getElementById('expenseForm');
        if (form) {
            if (validation.isValid) {
                form.classList.add('form-valid');
                form.classList.remove('form-invalid');
            } else {
                form.classList.remove('form-valid');
                form.classList.add('form-invalid');
            }
        }
    }

    /**
     * Validate individual field in real-time
     * @param {string} fieldName - Name of the field to validate
     */
    validateFieldRealTime(fieldName) {
        const field = document.getElementById(fieldName);
        const formData = this.getFormData();
        
        if (field) {
            const validation = this.formValidator.validateField(fieldName, formData[fieldName]);
            
            if (validation.isValid) {
                this.clearFieldError(fieldName);
                field.classList.add('field-valid');
                field.classList.remove('field-invalid');
            } else {
                this.showFieldError(fieldName, validation.error);
                field.classList.add('field-invalid');
                field.classList.remove('field-valid');
            }
        }

        // Update overall form state
        this.validateFormRealTime();
    }

    /**
     * Display validation errors for all fields
     * @param {Object} errors - Object with field names as keys and error messages as values
     */
    displayValidationErrors(errors) {
        // Clear all existing errors first
        this.clearAllFieldErrors();
        
        // Display new errors
        Object.keys(errors).forEach(fieldName => {
            this.showFieldError(fieldName, errors[fieldName]);
            
            // Add invalid class to field
            const field = document.getElementById(fieldName);
            if (field) {
                field.classList.add('field-invalid');
                field.classList.remove('field-valid');
            }
        });
    }

    /**
     * Show error message for a specific field
     * @param {string} fieldName - Name of the field
     * @param {string} errorMessage - Error message to display
     */
    showFieldError(fieldName, errorMessage) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        if (errorElement) {
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
            errorElement.classList.add('error-visible');
        }
    }

    /**
     * Clear error message for a specific field
     * @param {string} fieldName - Name of the field
     */
    clearFieldError(fieldName) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
            errorElement.classList.remove('error-visible');
        }

        // Remove invalid class from field
        const field = document.getElementById(fieldName);
        if (field) {
            field.classList.remove('field-invalid');
        }
    }

    /**
     * Clear all field errors
     */
    clearAllFieldErrors() {
        const formFields = ['itemName', 'amount', 'category'];
        formFields.forEach(fieldName => {
            this.clearFieldError(fieldName);
        });
    }

    /**
     * Show success message to user
     * @param {string} message - Success message
     */
    showSuccessMessage(message) {
        // Create or update success message element
        let successElement = document.getElementById('successMessage');
        if (!successElement) {
            successElement = document.createElement('div');
            successElement.id = 'successMessage';
            successElement.className = 'message success-message';
            
            // Insert after form
            const form = document.getElementById('expenseForm');
            if (form) {
                form.parentNode.insertBefore(successElement, form.nextSibling);
            }
        }

        successElement.textContent = message;
        successElement.style.display = 'block';
        successElement.classList.add('message-visible');

        // Auto-hide after 3 seconds
        setTimeout(() => {
            successElement.style.display = 'none';
            successElement.classList.remove('message-visible');
        }, 3000);
    }

    /**
     * Show error message to user
     * @param {string} message - Error message
     */
    showErrorMessage(message) {
        // Create or update error message element
        let errorElement = document.getElementById('errorMessage');
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = 'errorMessage';
            errorElement.className = 'message error-message';
            
            // Insert after form
            const form = document.getElementById('expenseForm');
            if (form) {
                form.parentNode.insertBefore(errorElement, form.nextSibling);
            }
        }

        errorElement.textContent = message;
        errorElement.style.display = 'block';
        errorElement.classList.add('message-visible');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorElement.style.display = 'none';
            errorElement.classList.remove('message-visible');
        }, 5000);
    }

    /**
     * Load transactions from localStorage using StorageManager
     */
    loadTransactions() {
        // Check if storage is available
        if (!StorageManager.isStorageAvailable()) {
            console.warn('localStorage is not available, running in memory-only mode');
            return;
        }

        const transactions = StorageManager.loadTransactions();
        this.appState.loadTransactions(transactions);
    }

    /**
     * Save transactions to localStorage using StorageManager
     * @returns {Object} Result object with success status and optional error
     */
    saveTransactions() {
        // Check if storage is available
        if (!StorageManager.isStorageAvailable()) {
            console.warn('localStorage is not available, cannot persist data');
            return { 
                success: false, 
                error: 'Storage is not available in this browser.' 
            };
        }

        const result = StorageManager.saveTransactions(this.appState.getTransactions());
        
        // Handle storage errors by showing user feedback
        if (!result.success) {
            this.handleStorageError(result);
        }
        
        return result;
    }

    /**
     * Handle storage errors with user feedback
     * @param {Object} result - Storage operation result
     */
    handleStorageError(result) {
        console.error('Storage error:', result.error);
        
        // Show user-friendly error notification based on error type
        let userMessage = result.error;
        let recoveryAction = null;
        
        switch (result.errorType) {
            case 'QUOTA_EXCEEDED':
                userMessage = 'Storage is full. Please delete some transactions to free up space.';
                recoveryAction = 'Consider exporting your data before deleting transactions.';
                break;
            case 'INVALID_FORMAT':
                userMessage = 'Data format error. Please refresh the page and try again.';
                recoveryAction = 'If the problem persists, your browser storage may be corrupted.';
                break;
            default:
                userMessage = 'Unable to save data. Please try again.';
                recoveryAction = 'Check your browser settings and ensure storage is enabled.';
        }
        
        // Show error with recovery suggestion
        this.showErrorMessage(`${userMessage} ${recoveryAction}`);
        
        // Also show UI feedback for immediate user awareness
        UIController.showFeedback(userMessage, 'error');
    }

    /**
     * Get storage information for debugging and user feedback
     * @returns {Object} Storage information
     */
    getStorageInfo() {
        return StorageManager.getStorageInfo();
    }


    /**
     * Clear form fields and reset validation state
     */
    clearForm() {
        const form = document.getElementById('expenseForm');
        if (form) {
            form.reset();
            
            // Clear all validation states
            this.clearAllFieldErrors();
            
            // Remove validation classes from fields
            const formFields = ['itemName', 'amount', 'category'];
            formFields.forEach(fieldName => {
                const field = document.getElementById(fieldName);
                if (field) {
                    field.classList.remove('field-valid', 'field-invalid');
                }
            });

            // Remove form validation classes
            form.classList.remove('form-valid', 'form-invalid');
            
            // Update button state after clearing
            this.validateFormRealTime();
            
            // Focus on first field for better UX
            const firstField = document.getElementById('itemName');
            if (firstField) {
                setTimeout(() => firstField.focus(), 100);
            }
        }
    }

    /**
     * Update all display components
     */
    updateDisplay() {
        this.updateBalance();
        this.updateTransactionList();
        this.updateChart();
    }

    /**
     * Update balance display using UIController
     */
    updateBalance() {
        UIController.updateBalance(this.appState.totalBalance);
    }

    /**
     * Update transaction list display using UIController
     * @param {string} newTransactionId - ID of newly added transaction for animation
     */
    updateTransactionList(newTransactionId = null) {
        const transactions = this.appState.getTransactions();
        UIController.renderTransactionList(transactions, (transactionId) => {
            this.deleteTransaction(transactionId);
        }, newTransactionId);
    }

    /**
     * Delete transaction by ID
     * @param {string} transactionId - ID of transaction to delete
     */
    deleteTransaction(transactionId) {
        // Show loading state for the specific transaction
        const transactionKomp = document.querySelector(`[data-transaction-id="${transactionId}"]`);
        if (transactionKomp) {
            transactionKomp.classList.add('transaction-loading');
        }

        try {
            // Find transaction for logging
            const transaction = this.appState.getTransactions().find(t => t.id === transactionId);
            
            if (!transaction) {
                console.warn('Transaction not found for deletion:', transactionId);
                this.showOperationFeedback('Transaction not found', 'error', 4000);
                UIController.showFeedback('Transaction not found', 'error');
                return;
            }

            // Store transaction for potential rollback
            const transactionBackup = { ...transaction };

            // Remove from state
            this.appState.removeTransaction(transactionId);
            
            // Save to localStorage with comprehensive error handling
            const saveResult = this.saveTransactions();
            if (saveResult.success) {
                // Update display
                this.updateDisplay();
                
                // Show success feedback
                const successMessage = `Deleted "${transaction.itemName}" (${UIController.formatCurrency(transaction.amount)})`;
                this.showOperationFeedback(successMessage, 'success', 3000);
                UIController.showFeedback(successMessage, 'success');
                
                console.log('Transaction deleted successfully:', transaction.itemName);
            } else {
                // Handle save error - restore transaction
                this.appState.addTransaction(Transaction.fromJSON(transactionBackup));
                
                const errorMessage = `Failed to delete transaction: ${saveResult.error}`;
                this.showOperationFeedback('Delete operation failed', 'error', 5000);
                UIController.showFeedback(errorMessage, 'error');
                
                // Restore UI state
                this.updateDisplay();
            }
        } catch (error) {
            console.error('Error deleting transaction:', error);
            this.handleApplicationError(error, 'transaction deletion', { transactionId });
            this.showOperationFeedback('An error occurred while deleting the transaction', 'error', 5000);
            UIController.showFeedback('An error occurred while deleting the transaction', 'error');
        } finally {
            // Remove loading state
            if (transactionKomp) {
                transactionKomp.classList.remove('transaction-loading');
            }
        }
    }

    /**
     * Format number as currency
     * @param {number} amount - Amount to format
     * @returns {string} Formatted currency string
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR'
        }).format(amount);
    }

    /**
     * Show loading state for operations
     * @param {string} operation - Name of the operation (e.g., 'saving', 'loading', 'deleting')
     * @param {string} target - Target element ID or 'global' for app-wide loading
     */
    showLoadingState(operation = 'processing', target = 'global') {
        if (target === 'global') {
            // Show global loading overlay
            let loadingOverlay = document.getElementById('globalLoadingOverlay');
            if (!loadingOverlay) {
                loadingOverlay = document.createElement('div');
                loadingOverlay.id = 'globalLoadingOverlay';
                loadingOverlay.className = 'loading-overlay visible';
                loadingOverlay.innerHTML = `
                    <div class="loading-content">
                        <div class="loading-spinner"></div>
                        <p class="loading-text">${this.capitalizeFirst(operation)}...</p>
                    </div>
                `;
                document.body.appendChild(loadingOverlay);
            } else {
                loadingOverlay.querySelector('.loading-text').textContent = `${this.capitalizeFirst(operation)}...`;
                loadingOverlay.classList.add('visible');
            }
        } else {
            // Show loading state for specific element
            const targetElement = document.getElementById(target);
            if (targetElement) {
                targetElement.classList.add('loading-state');
                
                // Add loading indicator if not present
                let loadingIndicator = targetElement.querySelector('.loading-indicator');
                if (!loadingIndicator) {
                    loadingIndicator = document.createElement('div');
                    loadingIndicator.className = 'loading-indicator';
                    loadingIndicator.innerHTML = `
                        <div class="loading-spinner"></div>
                        <span>${this.capitalizeFirst(operation)}...</span>
                    `;
                    targetElement.appendChild(loadingIndicator);
                } else {
                    loadingIndicator.querySelector('span').textContent = `${this.capitalizeFirst(operation)}...`;
                }
            }
        }
    }

    /**
     * Hide loading state
     * @param {string} target - Target element ID or 'global' for app-wide loading
     */
    hideLoadingState(target = 'global') {
        if (target === 'global') {
            const loadingOverlay = document.getElementById('globalLoadingOverlay');
            if (loadingOverlay) {
                loadingOverlay.classList.remove('visible');
                // Remove after animation
                setTimeout(() => {
                    if (loadingOverlay.parentNode) {
                        loadingOverlay.parentNode.removeChild(loadingOverlay);
                    }
                }, 300);
            }
        } else {
            const targetElement = document.getElementById(target);
            if (targetElement) {
                targetElement.classList.remove('loading-state');
                const loadingIndicator = targetElement.querySelector('.loading-indicator');
                if (loadingIndicator) {
                    loadingIndicator.remove();
                }
            }
        }
    }

    /**
     * Show operation feedback with auto-dismiss
     * @param {string} message - Feedback message
     * @param {string} type - Type of feedback ('success', 'error', 'warning', 'info')
     * @param {number} duration - Auto-dismiss duration in milliseconds (0 = no auto-dismiss)
     */
    showOperationFeedback(message, type = 'info', duration = 4000) {
        // Use UIController for consistent feedback display
        UIController.showFeedback(message, type);
        
        // Also log for debugging
        const logMethod = type === 'error' ? 'error' : type === 'warning' ? 'warn' : 'log';
        console[logMethod](`Operation feedback (${type}): ${message}`);
        
        // Show toast notification for important operations
        if (type === 'success' || type === 'error') {
            this.showToastNotification(message, type, duration);
        }
    }

    /**
     * Show toast notification
     * @param {string} message - Notification message
     * @param {string} type - Type of notification
     * @param {number} duration - Display duration in milliseconds
     */
    showToastNotification(message, type = 'info', duration = 4000) {
        // Create toast container if it doesn't exist
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type} toast-enter`;
        toast.innerHTML = `
            <div class="toast-content">
                <span class="toast-icon">${this.getToastIcon(type)}</span>
                <span class="toast-message">${message}</span>
                <button class="toast-close" aria-label="Close notification">×</button>
            </div>
        `;

        // Add close functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.dismissToast(toast));

        // Add to container
        toastContainer.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.classList.remove('toast-enter');
            toast.classList.add('toast-visible');
        }, 10);

        // Auto-dismiss if duration is set
        if (duration > 0) {
            setTimeout(() => {
                this.dismissToast(toast);
            }, duration);
        }

        return toast;
    }

    /**
     * Dismiss toast notification
     * @param {HTMLElement} toast - Toast element to dismiss
     */
    dismissToast(toast) {
        if (toast && toast.parentNode) {
            toast.classList.remove('toast-visible');
            toast.classList.add('toast-exit');
            
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    }

    /**
     * Get icon for toast notification
     * @param {string} type - Notification type
     * @returns {string} Icon character
     */
    getToastIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }

    /**
     * Capitalize first letter of string
     * @param {string} str - String to capitalize
     * @returns {string} Capitalized string
     */
    capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * Handle application errors with comprehensive error reporting
     * @param {Error} error - Error object
     * @param {string} context - Context where error occurred
     * @param {Object} additionalInfo - Additional error information
     */
    handleApplicationError(error, context = 'Unknown', additionalInfo = {}) {
        // Log detailed error information
        console.error(`Application Error in ${context}:`, {
            error: error,
            message: error.message,
            stack: error.stack,
            context: context,
            additionalInfo: additionalInfo,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        });

        // Determine user-friendly error message
        let userMessage = 'An unexpected error occurred. Please try again.';
        let recoveryActions = [];

        // Customize message based on error type and context
        if (error.name === 'TypeError') {
            userMessage = 'A technical error occurred. Please refresh the page.';
            recoveryActions.push('Refresh the page');
            recoveryActions.push('Clear browser cache if problem persists');
        } else if (error.name === 'ReferenceError') {
            userMessage = 'A component failed to load. Please refresh the page.';
            recoveryActions.push('Refresh the page');
            recoveryActions.push('Check your internet connection');
        } else if (context.includes('storage') || context.includes('localStorage')) {
            userMessage = 'Unable to save your data. Please check your browser settings.';
            recoveryActions.push('Enable browser storage/cookies');
            recoveryActions.push('Free up browser storage space');
        } else if (context.includes('chart') || context.includes('Chart')) {
            userMessage = 'Chart display error. The chart may not be available.';
            recoveryActions.push('Continue using other features');
            recoveryActions.push('Refresh page to retry chart loading');
        }

        // Show error to user
        this.showOperationFeedback(userMessage, 'error', 6000);
        
        // Show detailed error message with recovery actions
        const detailedMessage = recoveryActions.length > 0 
            ? `${userMessage}\n\nSuggested actions:\n• ${recoveryActions.join('\n• ')}`
            : userMessage;
            
        this.showErrorMessage(detailedMessage);

        // In development, also show technical details
        if (this.isDevelopmentMode()) {
            console.warn('Development mode - showing technical error details');
            this.showToastNotification(
                `Dev Error: ${error.message} in ${context}`, 
                'warning', 
                8000
            );
        }
    }

    /**
     * Check if application is in development mode
     * @returns {boolean} True if in development mode
     */
    isDevelopmentMode() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.protocol === 'file:';
    }

    /**
     * Validate application state and show warnings if needed
     */
    validateApplicationState() {
        const issues = [];

        // Check if Chart.js is loaded
        if (!ChartManager.isChartJsAvailable()) {
            issues.push('Chart.js library not loaded - charts will not be available');
        }

        // Check if localStorage is available
        if (!StorageManager.isStorageAvailable()) {
            issues.push('Browser storage not available - data will not persist');
        }

        // Check if required DOM elements exist
        const requiredElements = ['expenseForm', 'transactionList', 'totalBalance', 'expenseChart'];
        requiredElements.forEach(elementId => {
            if (!document.getElementById(elementId)) {
                issues.push(`Required element '${elementId}' not found`);
            }
        });

        // Show warnings for any issues found
        if (issues.length > 0) {
            console.warn('Application state validation issues:', issues);
            
            // Show user-friendly warning for critical issues
            const criticalIssues = issues.filter(issue => 
                issue.includes('not found') || issue.includes('not available')
            );
            
            if (criticalIssues.length > 0) {
                this.showOperationFeedback(
                    'Some features may not work properly. Please refresh the page.', 
                    'warning', 
                    5000
                );
            }
        }

        return issues.length === 0;
    }
}

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const expenseTracker = new ExpenseTracker();
    
    // Expose instance for testing purposes
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' ||
        window.location.protocol === 'file:') {
        window.expenseTrackerInstance = expenseTracker;
    }
});