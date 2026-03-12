/**
 * Civil-Sim Test Runner
 * Lightweight vanilla JS testing framework
 */

const TestRunner = {
    tests: [],
    results: [],

    /**
     * Register a test
     */
    test(name, fn) {
        this.tests.push({ name, fn });
    },

    /**
     * Register a test suite
     */
    describe(suiteName, fn) {
        const previousTests = this.tests.length;
        fn();
        // Tag new tests with suite name
        for (let i = previousTests; i < this.tests.length; i++) {
            this.tests[i].suite = suiteName;
        }
    },

    /**
     * Assert helpers
     */
    assert: {
        equal(actual, expected, message = '') {
            if (actual !== expected) {
                throw new Error(`${message} Expected ${expected}, got ${actual}`);
            }
        },

        notEqual(actual, expected, message = '') {
            if (actual === expected) {
                throw new Error(`${message} Expected values to differ, both are ${actual}`);
            }
        },

        true(value, message = '') {
            if (value !== true) {
                throw new Error(`${message} Expected true, got ${value}`);
            }
        },

        false(value, message = '') {
            if (value !== false) {
                throw new Error(`${message} Expected false, got ${value}`);
            }
        },

        exists(value, message = '') {
            if (value === null || value === undefined) {
                throw new Error(`${message} Expected value to exist`);
            }
        },

        greaterThan(actual, expected, message = '') {
            if (actual <= expected) {
                throw new Error(`${message} Expected ${actual} > ${expected}`);
            }
        },

        lessThan(actual, expected, message = '') {
            if (actual >= expected) {
                throw new Error(`${message} Expected ${actual} < ${expected}`);
            }
        },

        between(actual, min, max, message = '') {
            if (actual < min || actual > max) {
                throw new Error(`${message} Expected ${actual} between ${min} and ${max}`);
            }
        },

        arrayLength(arr, expected, message = '') {
            if (!Array.isArray(arr) || arr.length !== expected) {
                throw new Error(`${message} Expected array length ${expected}, got ${arr?.length || 'not array'}`);
            }
        },

        throws(fn, message = '') {
            let threw = false;
            try {
                fn();
            } catch (e) {
                threw = true;
            }
            if (!threw) {
                throw new Error(`${message} Expected function to throw`);
            }
        }
    },

    /**
     * Run all registered tests
     */
    async run() {
        console.log('🧪 Starting test run...\n');
        this.results = [];

        let passed = 0;
        let failed = 0;

        for (const test of this.tests) {
            try {
                await test.fn(this.assert);
                this.results.push({ name: test.name, suite: test.suite, passed: true });
                console.log(`  ✅ ${test.suite ? `[${test.suite}] ` : ''}${test.name}`);
                passed++;
            } catch (error) {
                this.results.push({ name: test.name, suite: test.suite, passed: false, error: error.message });
                console.error(`  ❌ ${test.suite ? `[${test.suite}] ` : ''}${test.name}`);
                console.error(`     ${error.message}`);
                failed++;
            }
        }

        console.log(`\n${'='.repeat(50)}`);
        console.log(`📊 Results: ${passed} passed, ${failed} failed`);
        console.log(`${'='.repeat(50)}\n`);

        return { passed, failed, total: this.tests.length, results: this.results };
    },

    /**
     * Clear all tests
     */
    clear() {
        this.tests = [];
        this.results = [];
    },

    /**
     * Generate HTML report
     */
    getReport() {
        let html = '<h2>Civil-Sim Test Results</h2>';
        html += `<p>Total: ${this.results.length} | Passed: ${this.results.filter(r => r.passed).length} | Failed: ${this.results.filter(r => !r.passed).length}</p>`;
        html += '<ul>';

        for (const result of this.results) {
            const icon = result.passed ? '✅' : '❌';
            html += `<li>${icon} ${result.suite ? `[${result.suite}] ` : ''}${result.name}`;
            if (!result.passed) {
                html += `<br><small style="color:red">${result.error}</small>`;
            }
            html += '</li>';
        }

        html += '</ul>';
        return html;
    }
};

// Export for use
if (typeof module !== 'undefined') {
    module.exports = TestRunner;
}
window.TestRunner = TestRunner;
