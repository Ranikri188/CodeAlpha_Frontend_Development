document.addEventListener('DOMContentLoaded', () => {
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const keys = document.querySelectorAll('.key');

  let expression = '';   // raw string, e.g. "12+5*3"
  let justEvaluated = false;

  const OPS = ['+', '-', '*', '/'];

  function formatForDisplay(expr) {
    return expr
      .replace(/\*/g, '×')
      .replace(/\//g, '÷')
      .replace(/-/g, '−');
  }

  function lastChar() {
    return expression.slice(-1);
  }

  function updateDisplay() {
    expressionEl.textContent = expression ? formatForDisplay(expression) : '\u00A0';
  }

  function showResult(value) {
    resultEl.textContent = value;
    resultEl.classList.remove('error');
  }

  function showError() {
    resultEl.textContent = 'Error';
    resultEl.classList.add('error');
  }

  function appendValue(value) {
    // Reset after a completed calculation when typing a new number
    if (justEvaluated) {
      if (!OPS.includes(value)) {
        expression = '';
        resultEl.textContent = '0';
      }
      justEvaluated = false;
    }

    if (value === '.') {
      // Prevent multiple decimals in the current number segment
      const segments = expression.split(/[+\-*/]/);
      const currentSegment = segments[segments.length - 1];
      if (currentSegment.includes('.')) return;
      if (currentSegment === '') expression += '0';
    }

    expression += value;
    updateDisplay();
    liveEvaluate();
  }

  function appendOperator(op) {
    if (justEvaluated) {
      justEvaluated = false;
    }

    if (expression === '' && op !== '-') return; // can't start with operator (except minus)

    if (OPS.includes(lastChar())) {
      // Replace the last operator with the new one
      expression = expression.slice(0, -1) + op;
    } else {
      expression += op;
    }
    updateDisplay();
  }

  function deleteLast() {
    if (justEvaluated) {
      clearAll();
      return;
    }
    expression = expression.slice(0, -1);
    updateDisplay();
    liveEvaluate();
  }

  function clearAll() {
    expression = '';
    justEvaluated = false;
    updateDisplay();
    resultEl.textContent = '0';
    resultEl.classList.remove('error');
  }

  function percent() {
    if (expression === '') return;
    if (OPS.includes(lastChar())) return;

    // Apply % to the trailing number segment
    const match = expression.match(/(-?\d*\.?\d+)$/);
    if (!match) return;
    const num = parseFloat(match[0]);
    const replaced = (num / 100).toString();
    expression = expression.slice(0, match.index) + replaced;
    updateDisplay();
    liveEvaluate();
  }

  function sanitizeForEval(expr) {
    // Only allow digits, operators, decimal points
    if (!/^[0-9+\-*/.]*$/.test(expr)) return null;
    return expr;
  }

  function evaluateExpression(expr) {
    const clean = sanitizeForEval(expr);
    if (clean === null || clean === '') return null;
    // Avoid trailing operator causing syntax error
    let toEval = clean;
    if (OPS.includes(toEval.slice(-1))) {
      toEval = toEval.slice(0, -1);
    }
    if (toEval === '' || toEval === '-') return null;

    try {
      // eslint-disable-next-line no-new-func
      const value = Function(`"use strict"; return (${toEval})`)();
      if (!isFinite(value)) return 'Infinity';
      return value;
    } catch {
      return null;
    }
  }

  function formatNumber(num) {
    if (num === 'Infinity') return 'Error';
    if (typeof num !== 'number') return String(num);
    // Trim long decimals
    if (Number.isInteger(num)) return num.toString();
    return parseFloat(num.toFixed(10)).toString();
  }

  function liveEvaluate() {
    if (expression === '') {
      resultEl.textContent = '0';
      resultEl.classList.remove('error');
      return;
    }
    const value = evaluateExpression(expression);
    if (value === null) return; // keep last shown result
    const formatted = formatNumber(value);
    if (formatted === 'Error') {
      showError();
    } else {
      showResult(formatted);
    }
  }

  function calculate() {
    if (expression === '') return;
    const value = evaluateExpression(expression);
    if (value === null) {
      showError();
      return;
    }
    const formatted = formatNumber(value);
    if (formatted === 'Error') {
      showError();
      expression = '';
    } else {
      showResult(formatted);
      expression = formatted;
    }
    justEvaluated = true;
    updateDisplay();
  }

  // ---------- Button handling ----------
  keys.forEach(key => {
    key.addEventListener('click', () => {
      const action = key.dataset.action;
      const value = key.dataset.value;

      if (action === 'clear') clearAll();
      else if (action === 'delete') deleteLast();
      else if (action === 'percent') percent();
      else if (action === 'equals') calculate();
      else if (action === 'operator') appendOperator(value);
      else if (value !== undefined) appendValue(value);

      flashKey(key);
    });
  });

  function flashKey(key) {
    key.classList.add('pressed');
    setTimeout(() => key.classList.remove('pressed'), 100);
  }

  function findKeyByValue(value) {
    return document.querySelector(`.key[data-value="${value}"]`);
  }

  function findOperatorKey(op) {
    return document.querySelector(`.key-op[data-value="${CSS.escape(op)}"]`);
  }

  // ---------- Keyboard support ----------
  document.addEventListener('keydown', e => {
    const { key } = e;

    if (/^[0-9]$/.test(key)) {
      appendValue(key);
      flashKey(findKeyByValue(key));
    } else if (key === '.') {
      appendValue('.');
      flashKey(findKeyByValue('.'));
    } else if (['+', '-', '*', '/'].includes(key)) {
      appendOperator(key);
      flashKey(findOperatorKey(key));
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
      flashKey(document.querySelector('.key-equal'));
    } else if (key === 'Backspace') {
      deleteLast();
      flashKey(document.querySelector('[data-action="delete"]'));
    } else if (key === 'Escape') {
      clearAll();
      flashKey(document.querySelector('[data-action="clear"]'));
    } else if (key === '%') {
      percent();
      flashKey(document.querySelector('[data-action="percent"]'));
    }
  });

  updateDisplay();
});
