export function normalizeMath(text) {
    return text
      .replace(/×/g, "\\times ")
      .replace(/÷/g, "\\div ")
      .replace(/√/g, "\\sqrt{}")
      .replace(/π/g, "\\pi ")
      .replace(/∞/g, "\\infty ")
      .replace(/≤/g, "\\le ")
      .replace(/≥/g, "\\ge ")
      .replace(/→/g, "\\to ")
      .replace(/\^(\d+)/g, "^{$1}")
      // Word math replacements
      // add more replacements for other symbols
  }
  