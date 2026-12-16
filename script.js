/* =====================================================================
   SIMPLE CALCULATOR (Variables, Functions, Loops, Conditionals)
   ===================================================================== */
const OPERATOR_SYMBOLS = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7", "%": "mod" };
const DIVIDE_BY_ZERO_MESSAGE = "Cannot divide by zero";
const ERROR_MESSAGE = "Invalid operation";

let currentInput = "0";
let previousInput = "";
let selectedOperator = null;
let shouldResetDisplay = false;
let hasError = false;

const displayElement = document.getElementById("display");
const expressionElement = document.getElementById("expression");
const buttons = document.querySelectorAll(".key");

function formatNumber(str) {
  // Keep what the user typed (including a trailing ".") but add thousands separators.
  const parts = str.split(".");
  const negative = parts[0].startsWith("-");
  const digits = negative ? parts[0].slice(1) : parts[0];
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const intPart = (negative ? "-" : "") + grouped;
  return parts.length > 1 ? intPart + "." + parts[1] : intPart;
}

function updateDisplay(errorText) {
  if (errorText) {
    displayElement.textContent = errorText;
    displayElement.classList.add("error");
  } else {
    displayElement.textContent = formatNumber(currentInput);
    displayElement.classList.remove("error");
  }

  // Highlight the active operator button
  for (let i = 0; i < buttons.length; i++) {
    const isActive =
      buttons[i].dataset.action === "operator" &&
      buttons[i].dataset.value === selectedOperator &&
      shouldResetDisplay;
    buttons[i].classList.toggle("active", isActive);
  }
}

function setExpression(text) {
  expressionElement.textContent = text;
}

function showError(message) {
  hasError = true;
  currentInput = "0";
  previousInput = "";
  selectedOperator = null;
  shouldResetDisplay = true;
  updateDisplay(message);
}

function appendDigit(digit) {
  if (hasError) {
    clearAll();
  }

  if (shouldResetDisplay) {
    if (selectedOperator === null) {
      setExpression(""); // starting fresh after "="
    }
    currentInput = digit;
    shouldResetDisplay = false;
  } else if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput.replace(/[-.]/g, "").length < 15) {
    currentInput += digit;
  }

  updateDisplay();
}

function appendDecimal() {
  if (hasError) {
    clearAll();
  }

  if (shouldResetDisplay) {
    if (selectedOperator === null) {
      setExpression("");
    }
    currentInput = "0.";
    shouldResetDisplay = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }

  updateDisplay();
}

function computeResult(firstStr, secondStr, operator) {
  const num1 = parseFloat(firstStr);
  const num2 = parseFloat(secondStr);

  if (Number.isNaN(num1) || Number.isNaN(num2)) {
    return { error: ERROR_MESSAGE };
  }

  let result;
  if (operator === "+") {
    result = num1 + num2;
  } else if (operator === "-") {
    result = num1 - num2;
  } else if (operator === "*") {
    result = num1 * num2;
  } else if (operator === "/") {
    if (num2 === 0) {
      return { error: DIVIDE_BY_ZERO_MESSAGE };
    }
    result = num1 / num2;
  } else if (operator === "%") {
    if (num2 === 0) {
      return { error: DIVIDE_BY_ZERO_MESSAGE };
    }
    result = num1 % num2;
  } else {
    return { error: ERROR_MESSAGE };
  }

  if (!Number.isFinite(result)) {
    return { error: ERROR_MESSAGE };
  }

  // Round to avoid floating-point noise such as 0.1 + 0.2 = 0.30000000000000004
  return { value: String(Math.round(result * 1e10) / 1e10) };
}

function chooseOperator(operator) {
  if (hasError) {
    return;
  }

  // Chain calculations: 2 + 3 + ... evaluates 2 + 3 first
  if (selectedOperator !== null && !shouldResetDisplay) {
    const outcome = computeResult(previousInput, currentInput, selectedOperator);
    if (outcome.error) {
      setExpression(
        formatNumber(previousInput) + " " + OPERATOR_SYMBOLS[selectedOperator] + " " + formatNumber(currentInput) + " ="
      );
      showError(outcome.error);
      return;
    }
    currentInput = outcome.value;
  }

  previousInput = currentInput;
  selectedOperator = operator;
  shouldResetDisplay = true;
  setExpression(formatNumber(previousInput) + " " + OPERATOR_SYMBOLS[operator]);
  updateDisplay();
}

function handleEquals() {
  if (hasError || selectedOperator === null || previousInput === "") {
    return;
  }

  const expressionText =
    formatNumber(previousInput) + " " + OPERATOR_SYMBOLS[selectedOperator] + " " + formatNumber(currentInput) + " =";
  const outcome = computeResult(previousInput, currentInput, selectedOperator);

  setExpression(expressionText);

  if (outcome.error) {
    showError(outcome.error);
    return;
  }

  currentInput = outcome.value;
  previousInput = "";
  selectedOperator = null;
  shouldResetDisplay = true;
  updateDisplay();
}

function handleBackspace() {
  if (hasError) {
    clearAll();
    return;
  }

  if (shouldResetDisplay) {
    return; // nothing typed yet to delete
  }

  if (currentInput.length > 1 && !(currentInput.length === 2 && currentInput.startsWith("-"))) {
    currentInput = currentInput.slice(0, -1);
  } else {
    currentInput = "0";
  }

  updateDisplay();
}

function clearAll() {
  currentInput = "0";
  previousInput = "";
  selectedOperator = null;
  shouldResetDisplay = false;
  hasError = false;
  setExpression("");
  updateDisplay();
}

function handleButtonAction(action, value) {
  if (action === "digit") {
    appendDigit(value);
  } else if (action === "decimal") {
    appendDecimal();
  } else if (action === "operator") {
    chooseOperator(value);
  } else if (action === "equals") {
    handleEquals();
  } else if (action === "backspace") {
    handleBackspace();
  } else if (action === "clear") {
    clearAll();
  }
}

// Loop to attach click event listeners to all calculator buttons
for (let i = 0; i < buttons.length; i++) {
  buttons[i].addEventListener("click", function () {
    handleButtonAction(this.dataset.action, this.dataset.value);
  });
}

// Keyboard support
document.addEventListener("keydown", function (event) {
  const key = event.key;
  if (key >= "0" && key <= "9") {
    appendDigit(key);
  } else if (key === ".") {
    appendDecimal();
  } else if (key === "+" || key === "-" || key === "*" || key === "/" || key === "%") {
    event.preventDefault();
    chooseOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleEquals();
  } else if (key === "Backspace") {
    handleBackspace();
  } else if (key === "Escape" || key.toLowerCase() === "c") {
    clearAll();
  }
});

updateDisplay();
