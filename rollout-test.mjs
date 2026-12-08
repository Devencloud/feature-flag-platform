const BASE = process.env.BASE_URL || "http://localhost:8081";
const PERCENT = 20;
const USERS = 100;
const PASSWORD = "user0000";

async function call(method, path, body, token) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

async function main() {
  let enabled = 0;
  let created = 0;

  for (let i = 1; i <= USERS; i++) {
    const credentials = { email: `user${i}@gmail.com`, password: PASSWORD };

    let login = await call("POST", "/api/auth/login", credentials);
    if (login.status === 401) {
      const reg = await call("POST", "/api/auth/register", { ...credentials, name: `USER${i}` });
      if (reg.status >= 300) throw new Error(`Register failed for user${i}: ${reg.status}`);
      created++;
      login = await call("POST", "/api/auth/login", credentials);
    }
    if (login.status !== 200) throw new Error(`Login failed for user${i}: ${login.status}`);

    const flag = await call("GET", "/api/flags/evaluate?flagKey=stories_enabled", null, login.json.accessToken);
    if (flag.status !== 200) throw new Error(`Evaluate failed for user${i}: ${flag.status}`);
    if (flag.json.enabled) enabled++;
  }

  const p = PERCENT / 100;
  const margin = Math.ceil(2 * Math.sqrt(USERS * p * (1 - p)));
  const pass = Math.abs(enabled - USERS * p) <= margin;

  console.log(`Users created this run: ${created}`);
  console.log(`Enabled: ${enabled}, Disabled: ${USERS - enabled}`);
  console.log(`Expected enabled: ${USERS * p} (+/- ${margin}) -> ${pass ? "PASS" : "FAIL"}`);
}

main().catch((e) => console.error(e));