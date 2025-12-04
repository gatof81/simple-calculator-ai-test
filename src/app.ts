// Select DOM elements
const display = document.getElementById('display') as HTMLInputElement;
const historyDiv = document.getElementById('history') as HTMLDivElement;

// State variables
let currentInput = '';
let operator = '';
let previousValue = 0;
let memory = 0;
let isNewCalculation = true;
let calculationHistory: string[] = [];

// Add click event listeners to all buttons
document.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => {
                const value = button.getAttribute('data-value') || button.textContent;
                if (value) {
                        handleInput(value);
                }
        });
});

// Keyboard support for better user experience
document.addEventListener('keydown', (event) => {
        const key = event.key;
        if (key >= '0' && key <= '9' || key === '.') {
                handleInput(key);
        } else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '%') {
                handleInput(key);
        } else if (key === 'Enter' || key === '=') {
                handleInput('=');
        } else if (key === 'Escape' || key === 'c' || key === 'C') {
                handleInput('C');
        } else if (key === 'Backspace') {
                handleInput('⌫');
        }
});

/**
 * Handles all user input (clicks and key presses)
 * @param value - The input value to process
 */
function handleInput(value: string) {
        // Handle numbers and decimal point
        if (value >= '0' && value <= '9' || value === '.') {
                if (isNewCalculation) {
                        currentInput = '';
                        isNewCalculation = false;
                }
                currentInput += value;
                display.value = currentInput;
        } else if (value === '(' || value === ')') {
                if (isNewCalculation) {
                        currentInput = '';
                        isNewCalculation = false;
                }
                currentInput += value;
                display.value = currentInput;
                // Clear functions
        } else if (value === 'C') {
                currentInput = '';
                operator = '';
                previousValue = 0;
                display.value = '0';
                isNewCalculation = true;
        } else if (value === '⌫') {
                currentInput = currentInput.slice(0, -1);
                display.value = currentInput || '0';
        } else if (value === 'CE') {
                currentInput = '';
                display.value = '0';
        } else if (value === '=') {
                calculate();
                // Memory functions
        } else if (value === 'MC') {
                memory = 0;
        } else if (value === 'MR') {
                currentInput = memory.toString();
                display.value = currentInput;
        } else if (value === 'MS') {
                if (currentInput) {
                        memory = parseFloat(currentInput);
                }
        } else if (value === 'M+') {
                if (currentInput) {
                        memory += parseFloat(currentInput);
                }
                // Scientific functions
        } else if (value === 'sin') {
                applyFunction(Math.sin);
        } else if (value === 'cos') {
                applyFunction(Math.cos);
        } else if (value === 'tan') {
                applyFunction(Math.tan);
        } else if (value === 'log') {
                applyFunction(Math.log10);
        } else if (value === 'ln') {
                applyFunction(Math.log);
        } else if (value === 'sqrt') {
                applyFunction(Math.sqrt);
        } else if (value === 'x²') {
                if (currentInput) {
                        const num = parseFloat(currentInput);
                        currentInput = (num * num).toString();
                        display.value = currentInput;
                        addToHistory(`${num}² = ${currentInput}`);
                }
        } else if (value === 'xʸ') {
                if (currentInput) {
                        previousValue = parseFloat(currentInput);
                        operator = '^';
                        currentInput = '';
                }
        } else if (value === 'π') {
                currentInput = Math.PI.toString();
                display.value = currentInput;
        } else if (value === 'e') {
                currentInput = Math.E.toString();
                display.value = currentInput;
        } else if (value === '%') {
                if (currentInput) {
                        currentInput = (parseFloat(currentInput) / 100).toString();
                        display.value = currentInput;
                }
        } else if (value === '1/x') {
                if (currentInput && parseFloat(currentInput) !== 0) {
                        currentInput = (1 / parseFloat(currentInput)).toString();
                        display.value = currentInput;
                        addToHistory(`1/${parseFloat(currentInput)} = ${currentInput}`);
                } else {
                        display.value = 'Error';
                }
        } else if (value === '±') {
                if (currentInput) {
                        currentInput = (-parseFloat(currentInput)).toString();
                        display.value = currentInput;
                }
        } else if (value === '!') {
                if (currentInput) {
                        const num = parseInt(currentInput);
                        if (num >= 0 && num <= 20) {
                                currentInput = factorial(num).toString();
                                display.value = currentInput;
                                addToHistory(`${num}! = ${currentInput}`);
                        } else {
                                display.value = 'Error';
                        }
                }
        } else {
                // Handle operators (+, -, *, /, etc.)
                if (currentInput) {
                        previousValue = parseFloat(currentInput);
                        operator = value;
                        currentInput = '';
                }
        }
}

/**
 * Performs the calculation based on the current operator and values
 */
function calculate() {
        if (operator && currentInput) {
                const currentValue = parseFloat(currentInput);
                let result = 0;
                let expression = '';

                switch (operator) {
                        case '+':
                                result = previousValue + currentValue;
                                expression = `${previousValue} + ${currentValue}`;
                                break;
                        case '-':
                                result = previousValue - currentValue;
                                expression = `${previousValue} - ${currentValue}`;
                                break;
                        case '*':
                                result = previousValue * currentValue;
                                expression = `${previousValue} × ${currentValue}`;
                                break;
                        case '/':
                                if (currentValue !== 0) {
                                        result = previousValue / currentValue;
                                        expression = `${previousValue} ÷ ${currentValue}`;
                                } else {
                                        display.value = 'Error';
                                        return;
                                }
                                break;
                        case '^':
                                result = Math.pow(previousValue, currentValue);
                                expression = `${previousValue}^${currentValue}`;
                                break;
                }

                display.value = result.toString();
                addToHistory(`${expression} = ${result}`);
                currentInput = result.toString();
                operator = '';
                previousValue = 0;
                isNewCalculation = true;
        }
}

/**
 * Applies a single-argument math function (e.g., sin, cos)
 * @param func - The math function to apply
 */
function applyFunction(func: (x: number) => number) {
        if (currentInput) {
                const num = parseFloat(currentInput);
                const result = func(num);
                const funcName = getFunctionName(func);
                currentInput = result.toString();
                display.value = currentInput;
                addToHistory(`${funcName}(${num}) = ${result}`);
        }
}

/**
 * Helper to get the string representation of a math function
 */
function getFunctionName(func: Function): string {
        if (func === Math.sin) return 'sin';
        if (func === Math.cos) return 'cos';
        if (func === Math.tan) return 'tan';
        if (func === Math.log10) return 'log';
        if (func === Math.log) return 'ln';
        if (func === Math.sqrt) return '√';
        return 'func';
}

/**
 * Calculates the factorial of a number recursively
 */
function factorial(n: number): number {
        if (n === 0 || n === 1) return 1;
        return n * factorial(n - 1);
}

/**
 * Adds a calculation to the history and updates the display
 */
function addToHistory(entry: string) {
        calculationHistory.unshift(entry);
        if (calculationHistory.length > 10) {
                calculationHistory = calculationHistory.slice(0, 10);
        }
        updateHistoryDisplay();
}

/**
 * Updates the history UI component
 */
function updateHistoryDisplay() {
        historyDiv.innerHTML = '<h3>History</h3>' +
                calculationHistory.map(entry => `<div class="history-item">${entry}</div>`).join('');
}

// Initialize display
display.value = '0';
