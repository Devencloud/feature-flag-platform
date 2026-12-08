
import { useEffect, useState } from "react";
import { getArchivedFlags, restoreFlag } from "../api";

export default function ArchivedFlags() {
  const [flags, setFlags] = useState([]);
  const [status, setStatus] = useState("loading");
  const [restoringKey, setRestoringKey] = useState(null);
  const [error, setError] = useState("");

  async function loadFlags() {
    setStatus("loading");
    setError("");

    try {
      const data = await getArchivedFlags();
      setFlags(data);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("offline");
    }
  }

  useEffect(() => {
    loadFlags();
  }, []);

  async function handleRestore(flagKey) {
    setRestoringKey(flagKey);
    setError("");

    try {
      await restoreFlag(flagKey);

      setFlags((prev) =>
        prev.filter((flag) => flag.flagKey !== flagKey)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRestoringKey(null);
    }
  }

  return (
    <main className="dashboard">
      <header>
        <div>
          <h1>Archived Flags</h1>
          <p>View and restore previously archived feature flags.</p>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      {status === "loading" && (
        <div className="empty">
          <p>Loading archived flags...</p>
        </div>
      )}

      {status === "offline" && (
        <div className="empty">
          <h2>Couldn't load archived flags</h2>
          <p>Check your Management Server connection.</p>
          <button onClick={loadFlags}>Try again</button>
        </div>
      )}

      {status === "ready" && flags.length === 0 && (
        <div className="empty">
          <h2>No archived flags</h2>
          <p>Flags you archive will appear here.</p>
        </div>
      )}

      {status === "ready" && flags.length > 0 && (
        <section className="grid">
          {flags.map((flag) => (
            <article className="card" key={flag.id}>
              <div className="row">
                <h2>{flag.flagKey}</h2>
                <span className="state">ARCHIVED</span>
              </div>

              <p>{flag.description || "No description"}</p>

              <div className="percent">
                {flag.rolloutPercent}
                <small>% rollout</small>
              </div>

              <div className="targeting">
                <div className="targeting-heading">TARGETING</div>

                <div className="target-row">
                  <span>Allowed roles</span>
                  <strong>
                    {flag.allowedRoles?.length
                      ? flag.allowedRoles.join(", ")
                      : "None"}
                  </strong>
                </div>

                <div className="target-row">
                  <span>Specific users</span>
                  <strong>
                    {flag.allowedUserIds?.length || 0}
                  </strong>
                </div>
              </div>

              <button
                className="primary"
                disabled={restoringKey !== null}
                onClick={() => handleRestore(flag.flagKey)}
              >
                {restoringKey === flag.flagKey
                  ? "Restoring..."
                  : "Restore flag"}
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
