"use client";

import { useState } from "react";
import * as client from "./client";

type Status = { readyState?: number; state?: string; database?: string };

export default function ConnectionStatus() {
  const [status, setStatus] = useState<Status | null>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    setError("");
    try {
      setStatus(await client.fetchConnectionStatus());
    } catch {
      setStatus(null);
      setError("Could not reach the Express server.");
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        The Express server reads <code>DATABASE_CONNECTION_STRING</code> and connects with
        Mongoose. This panel asks the server for its connection status.
      </p>
      <button
        type="button"
        id="wd-lab6-read-connection"
        onClick={readStatus}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        Read connection status
      </button>
      {!status && !error && <p>Click to read the connection status.</p>}
      {status && (
        <p id="wd-lab6-connection-status" className="mt-2">
          State: <b>{status.state}</b> (readyState {status.readyState}), database{" "}
          <b>{status.database}</b>
        </p>
      )}
      {error && (
        <p className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>
      )}
      <hr />
    </div>
  );
}
