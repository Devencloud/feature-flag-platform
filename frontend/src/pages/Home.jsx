
import { useEffect, useState } from "react";
import { getFlags, createFlag, updateFlag, archiveFlag } from "../api";

const EMPTY = {
  flagKey: "",
  description: "",
  enabled: true,
  rolloutPercent: 0,
  employees: true,
  userIds: "",
};

export default function Home() {
  const [flags, setFlags] = useState([]);
  const [status, setStatus] = useState("loading");
  const [open, setOpen] = useState(false);
  const [selectedFlag, setSelectedFlag] = useState(null);

  const load = () =>
    getFlags()
      .then((data) => {
        setFlags(data);
        setStatus("ready");
      })
      .catch(() => setStatus("offline"));

  useEffect(() => {
    load();
  }, []);

  function openEdit(flag) {
    setSelectedFlag(flag);
  }

  function closeEdit() {
    setSelectedFlag(null);
  }

  return (
    <main className="dashboard">
      <nav>
        <span className="logo"><i />Flag Console</span>
        <span className={`server ${status}`}>
          {status === "ready"
            ? "Server connected"
            : status === "offline"
              ? "Server offline"
              : "Connecting"}
        </span>
      </nav>

      <header>
        <div>
          <h1>Release with a dial,<br />not a deploy.</h1>
          <p>Turn features on for a few people, then everyone.</p>
        </div>
        <button className="primary" onClick={() => setOpen(true)}>
          New flag
        </button>
      </header>

      <dl className="stats">
        <div>
          <dt>Total flags</dt>
          <dd>{flags.length}</dd>
        </div>
        <div className="live">
          <dt>Switched on</dt>
          <dd>{flags.filter((f) => f.enabled).length}</dd>
        </div>
        <div>
          <dt>Switched off</dt>
          <dd>{flags.filter((f) => !f.enabled).length}</dd>
        </div>
      </dl>

      {status === "offline" && (
        <div className="empty">
          <h2>Can’t reach the server</h2>
          <p>Start the management server, then try again.</p>
          <button onClick={load}>Try again</button>
        </div>
      )}

      {status === "ready" && flags.length === 0 && (
        <div className="empty">
          <h2>No flags yet</h2>
          <p>Create one to control your first feature.</p>
          <button className="primary" onClick={() => setOpen(true)}>
            Create flag
          </button>
        </div>
      )}

      <section className="grid">
        {flags.map((f) => (
          <FlagCard
            key={f.id}
            flag={f}
            onClick={() => openEdit(f)}
          />
        ))}
      </section>

      {open && (
        <CreatePanel
          onClose={() => setOpen(false)}
          onCreated={() => {
            setOpen(false);
            load();
          }}
        />
      )}

      {selectedFlag && (
        <EditPanel
          key={selectedFlag.flagKey}
          flag={selectedFlag}
          onClose={closeEdit}
          onUpdated={() => {
            closeEdit();
            load();
          }}
        />
      )}
    </main>
  );
}

function FlagCard({ flag, onClick }) {
  const roles = flag.allowedRoles || [];
  const userCount = flag.allowedUserIds?.length || 0;

  return (
    <article
      className={flag.enabled ? "card on" : "card"}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      title="Click to edit flag"
    >
      <div className="row">
        <h2>{flag.flagKey}</h2>
        <span className="state">{flag.enabled ? "On" : "Off"}</span>
      </div>

      <p>{flag.description || "No description"}</p>

      <div className="percent">
        {flag.rolloutPercent}<small>% rollout</small>
      </div>

      <div className="meter">
        {Array.from({ length: 50 }, (_, i) => (
          <i
            key={i}
            className={i * 2 < flag.rolloutPercent ? "lit" : ""}
          />
        ))}
      </div>

      <div className="targeting">
        <div className="targeting-heading">TARGETING</div>

        {roles.length > 0 && (
          <div className="target-row">
            <span>Allowed roles</span>
            <strong>{roles.join(", ")}</strong>
          </div>
        )}

        {userCount > 0 && (
          <div className="target-row">
            <span>Specific users</span>
            <strong>{userCount} {userCount === 1 ? "user" : "users"}</strong>
          </div>
        )}

        {roles.length === 0 && userCount === 0 && (
          <div className="target-empty">No explicit targeting rules</div>
        )}
      </div>
    </article>
  );
}

function CreatePanel({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await createFlag({
        flagKey: form.flagKey,
        description: form.description,
        enabled: form.enabled,
        rolloutPercent: form.rolloutPercent,
        allowedRoles: form.employees ? ["EMPLOYEE"] : [],
        allowedUserIds: form.userIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });

      onCreated();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <form
        className="panel"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2>New flag</h2>

        <label>
          Key
          <input
            required
            autoFocus
            pattern="[a-z0-9_]+"
            maxLength={100}
            placeholder="new_feature"
            value={form.flagKey}
            onChange={(e) => set("flagKey", e.target.value)}
          />
        </label>

        <label>
          Description
          <input
            maxLength={255}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </label>

        <label>
          Rollout: {form.rolloutPercent}%
          <input
            type="range"
            min="0"
            max="100"
            value={form.rolloutPercent}
            onChange={(e) =>
              set("rolloutPercent", Number(e.target.value))
            }
          />
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => set("enabled", e.target.checked)}
          />
          Flag is on
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={form.employees}
            onChange={(e) => set("employees", e.target.checked)}
          />
          Always include employees
        </label>

        <label>
          User IDs, separated by commas
          <input
            value={form.userIds}
            onChange={(e) => set("userIds", e.target.value)}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="row">
          <button type="button" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>
            {saving ? "Creating…" : "Create flag"}
          </button>
        </div>
      </form>
    </div>
  );
}


function EditPanel({ flag, onClose, onUpdated }) {
  const [form, setForm] = useState({
    description: flag.description || "",
    enabled: flag.enabled,
    rolloutPercent: flag.rolloutPercent,
    roles: (flag.allowedRoles || []).join(", "),
    userIds: (flag.allowedUserIds || []).join(", "),
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const set = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await updateFlag(flag.flagKey, {
        description: form.description,
        enabled: form.enabled,
        rolloutPercent: form.rolloutPercent,
        allowedRoles: form.roles
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        allowedUserIds: form.userIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });

      onUpdated();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function handleArchive() {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${flag.flagKey}"?`
    );

    if (!confirmed) return;

    setArchiving(true);
    setError("");

    try {
      await archiveFlag(flag.flagKey);
      onUpdated();
    } catch (err) {
      setError(err.message);
      setArchiving(false);
    }
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <form
        className="panel"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <div className="row">
          <h2>Edit flag</h2>
          <span className="state">{flag.flagKey}</span>
        </div>

        <label>
          Description
          <input
            maxLength={255}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </label>

        <label>
          Rollout: {form.rolloutPercent}%
          <input
            type="range"
            min="0"
            max="100"
            value={form.rolloutPercent}
            onChange={(e) =>
              set("rolloutPercent", Number(e.target.value))
            }
          />
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => set("enabled", e.target.checked)}
          />
          Flag is on
        </label>

        <label>
          Allowed roles, separated by commas
          <input
            placeholder="EMPLOYEE, ADMIN"
            value={form.roles}
            onChange={(e) => set("roles", e.target.value)}
          />
        </label>

        <label>
          Allowed user IDs, separated by commas
          <input
            value={form.userIds}
            onChange={(e) => set("userIds", e.target.value)}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <div className="row">
          <button
            type="button"
            onClick={handleArchive}
            disabled={saving || archiving}
          >
            {archiving ? "Archiving..." : "Archive flag"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || archiving}
          >
            Cancel
          </button>

          <button
            className="primary"
            disabled={saving || archiving}
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
