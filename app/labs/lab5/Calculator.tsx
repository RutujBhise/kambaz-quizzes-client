"use client";

import { useEffect, useState } from "react";

const field = "rounded border border-neutral-300 px-2 py-1";

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const symbols: Record<string, string> = {
    add: "+",
    subtract: "−",
    multiply: "×",
    divide: "÷",
  };

  const calculate = async (op: string) => {
    setError("");
    try {
      const response = await fetch(
        `/api/lab5/calculator?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}&operation=${op}`,
      );
      const data = await response.json();
      if (!response.ok) {
        setResult("");
        setError(data.error ?? `HTTP ${response.status}`);
        return;
      }
      setResult(`${data.a} ${symbols[op] ?? op} ${data.b} = ${data.result}`);
    } catch {
      setResult("");
      setError("Unable to reach the calculator route");
    }
  };

  useEffect(() => {
    calculate(operation);
    // recalculate only when the operation changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [operation]);

  return (
    <div id="wd-calculator-next-web-api">
      <h3>Calculator (Next.js Web API)</h3>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <label htmlFor="wd-calc-a">A:</label>
        <input
          id="wd-calc-a"
          className={`w-24 ${field}`}
          value={a}
          onChange={(e) => setA(e.target.value)}
          placeholder="A"
        />
        <label htmlFor="wd-calc-b">B:</label>
        <input
          id="wd-calc-b"
          className={`w-24 ${field}`}
          value={b}
          onChange={(e) => setB(e.target.value)}
          placeholder="B"
        />
        <label htmlFor="wd-calc-operation">Operation:</label>
        <select
          id="wd-calc-operation"
          className={field}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
        >
          <option value="add">+</option>
          <option value="subtract">−</option>
          <option value="multiply">×</option>
          <option value="divide">÷</option>
          <option value="power">^ (unsupported)</option>
        </select>
        <button
          type="button"
          id="wd-calc-calculate"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() => calculate(operation)}
        >
          Calculate
        </button>
      </div>
      <input
        id="wd-calc-result"
        readOnly
        className={`w-64 ${field}`}
        value={result}
        placeholder="Result"
      />
      {error && (
        <p id="wd-calc-error" className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <hr />
    </div>
  );
}
