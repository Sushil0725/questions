import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { BlockMath } from "react-katex";
import { normalizeMath } from "./normalizeMath"; // <-- keep in same folder or utils/
import "mathlive";

export default function AddQuestion() {
  const [question, setQuestion] = useState("");
  const [latex, setLatex] = useState("");
  const [mode, setMode] = useState("visual"); // visual | latex | preview
  const mfRef = useRef(null);

  useEffect(() => {
    const el = mfRef.current;
    if (!el) return;
    const handleInput = () => {
      setLatex(el.getValue("latex"));
    };
    el.addEventListener("input", handleInput);
    return () => el.removeEventListener("input", handleInput);
  }, []);

  useEffect(() => {
    if (mode !== "visual") return;
    const el = mfRef.current;
    if (!el) return;
    const current = el.getValue("latex");
    if (current !== latex) el.setValue(latex || "");
  }, [latex, mode]);

  // Insert LaTeX template into visual editor (fallback to LaTeX mode if unsupported)
  const insert = (latexCmd, options = {}) => {
    const { forceLatexMode = false } = options;
    if (mode !== "visual" || forceLatexMode || !mfRef.current) {
      setLatex((prev) => (prev ? `${prev} ${latexCmd}` : latexCmd));
      if (mode === "visual") setMode("latex");
      return;
    }

    const before = mfRef.current.getValue("latex");
    mfRef.current.insert(latexCmd);
    mfRef.current.focus();
    const after = mfRef.current.getValue("latex");

    // If input was ignored, switch to LaTeX mode.
    if (after === before) {
      setLatex((prev) => (prev ? `${prev} ${latexCmd}` : latexCmd));
      setMode("latex");
      return;
    }

    setLatex(after);
  };

  const insertMatrix = (latexCmd) => insert(latexCmd);

  const cmd = (c) => {
    if (!mfRef.current) return;
    if (c === "factorial") {
      mfRef.current.insert("!");
      mfRef.current.focus();
      setLatex(mfRef.current.getValue("latex"));
    }
  };

  // Handle paste from Word/website
  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    const normalized = normalizeMath(text);
    if (mfRef.current) {
      mfRef.current.insert(normalized);
      setLatex(mfRef.current.getValue("latex"));
    } else {
      setLatex(normalized); // fallback
    }
  };

  // Submit question to backend
  const submit = async () => {
    if (!question || !latex) return alert("Question text and formula required");
    await axios.post("http://localhost:5000/questions", {
      question_text: question,
      formula: latex
    });
    setQuestion("");
    setLatex("");
    alert("Question saved!");
  };

  return (
    <div>
      <h2>Universal Math Question Editor</h2>

      {/* Question text */}
      <input
        placeholder="Question text"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />

      {/* Mode switch */}
      <div style={{ margin: "10px 0" }}>
        <button onClick={() => setMode("visual")}>Visual</button>
        <button onClick={() => setMode("latex")}>LaTeX</button>
        <button onClick={() => setMode("preview")}>Preview</button>
      </div>

      {/* Toolbar */}
      <Toolbar title="Basic">
        <B label="a/b" onClick={() => insert("\\frac{}{}")} />
        <B label="x²" onClick={() => insert("^{}")} />
        <B label="xₙ" onClick={() => insert("_{}")} />
        <B label="√" onClick={() => insert("\\sqrt{}")} />
        <B label="ⁿ√" onClick={() => insert("\\sqrt[]{}")} />
        <B label="|" onClick={() => insert("\\left| \\right|")} />
        <B label="!" onClick={() => cmd("factorial")} />
      </Toolbar>

      <Toolbar title="Calculus">
        <B label="∫" onClick={() => insert("\\int_{}^{}")} />
        <B label="∂" onClick={() => insert("\\frac{\\partial}{\\partial x}")} />
        <B label="d/dx" onClick={() => insert("\\frac{d}{dx}")} />
        <B label="lim" onClick={() => insert("\\lim_{x \\to 0}")} />
        <B label="Σ" onClick={() => insert("\\sum_{}^{}")} />
        <B label="Π" onClick={() => insert("\\prod_{}^{}")} />
      </Toolbar>

      <Toolbar title="Matrices">
        <B label="2x2" onClick={() =>
          insertMatrix("\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}")
        } />
        <B label="3x3" onClick={() =>
          insertMatrix("\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}")
        } />
        <B label="det" onClick={() =>
          insertMatrix("\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}")
        } />
        <B label="vector" onClick={() =>
          insertMatrix("\\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix}")
        } />
      </Toolbar>

      <Toolbar title="Trig & Logs">
        <B label="sin" onClick={() => insert("\\sin")} />
        <B label="cos" onClick={() => insert("\\cos")} />
        <B label="tan" onClick={() => insert("\\tan")} />
        <B label="log" onClick={() => insert("\\log_{}")} />
        <B label="ln" onClick={() => insert("\\ln")} />
        <B label="eˣ" onClick={() => insert("e^{}")} />
      </Toolbar>

      <Toolbar title="Sets & Symbols">
        <B label="∈" onClick={() => insert("\\in")} />
        <B label="∉" onClick={() => insert("\\notin")} />
        <B label="⊂" onClick={() => insert("\\subset")} />
        <B label="⊆" onClick={() => insert("\\subseteq")} />
        <B label="∪" onClick={() => insert("\\cup")} />
        <B label="∩" onClick={() => insert("\\cap")} />
        <B label="ℝ" onClick={() => insert("\\mathbb{R}")} />
        <B label="∞" onClick={() => insert("\\infty")} />
      </Toolbar>

      <Toolbar title="Relations">
        <B label="=" onClick={() => insert("=")} />
        <B label="≠" onClick={() => insert("\\neq")} />
        <B label="≤" onClick={() => insert("\\le")} />
        <B label="≥" onClick={() => insert("\\ge")} />
        <B label="→" onClick={() => insert("\\to")} />
      </Toolbar>

      {/* Visual MathQuill editor */}
      {mode === "visual" && (
        <div style={editorStyle} onPaste={handlePaste}>
          <math-field ref={mfRef} style={{ width: "100%", minHeight: 36 }} />
        </div>
      )}

      {/* LaTeX textarea */}
      {mode === "latex" && (
        <textarea
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          style={{ width: "100%", height: 120 }}
        />
      )}

      {/* Preview */}
      {mode === "preview" && (
        <div style={editorStyle}>
          <BlockMath math={latex || " "} />
        </div>
      )}

      <br />
      <button onClick={submit}>Save Question</button>
      <p><strong>Generated LaTeX:</strong></p>
      <code style={latexBox}>{latex}</code>
    </div>
  );
}

/* ---------- TOOLBAR COMPONENTS ---------- */
function Toolbar({ title, children }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <strong>{title}</strong>
      <div style={bar}>{children}</div>
    </div>
  );
}

function B({ label, onClick }) {
  return (
    <button onClick={onClick} style={btn}>
      {label}
    </button>
  );
}

/* ---------- STYLES ---------- */
const bar = { display: "flex", gap: 6, flexWrap: "wrap" };
const btn = { padding: "4px 8px", cursor: "pointer" };
const editorStyle = { border: "1px solid #ccc", padding: 10, minHeight: 70, marginBottom: 10 };
const latexBox = { background: "#f4f4f4", padding: 6, display: "block" };
