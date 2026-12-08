# Feature Flag Platform

Turn features on for a few users, then everyone, without redeploying.

An admin changes a flag on a dashboard, and applications pick it up within seconds through a Java SDK. **SOCIAL**, a small demo app, uses it to roll out a Stories feature.

**Live:** [Flag Console](https://feature-flag-platform.pages.dev) (admin sign-in required) · [SOCIAL demo](https://social-frontend-z8j.pages.dev)

> The backends run on a free tier, so the first request after a quiet period can take a minute or more.

## Features

- Create, update, archive and restore flags
- Target by user ID or role, or roll out to a percentage of users
- Sticky rollouts: the same user gets the same answer, and raising the percentage keeps earlier users enabled
- Flags are evaluated in memory inside the application, with no network call per check
- Efficient syncing using config versions and `ETag` / `304 Not Modified`
- JWT access and refresh tokens for people, a separate SDK key for applications

## Architecture

```mermaid
flowchart LR
    Admin[Flag Console<br/>React] -->|JWT| MS[management-server<br/>Spring Boot]
    MS --> DB1[(flags database)]
    SDK -->|polls /sdk/config<br/>with SDK key| MS
    subgraph SB[social-backend]
        SDK[flag-sdk]
    end
    SF[SOCIAL frontend<br/>React] -->|JWT| SB
    SB --> DB2[(social database)]
```

| Module | Responsibility |
|---|---|
| `management-server` | Stores flags, authenticates admins, serves configuration to SDKs |
| `flag-sdk` | Java library that syncs configuration and evaluates flags |
| `frontend` | Flag Console, the admin dashboard |
| `social-backend` | Demo API that uses the SDK |
| `social-frontend` | Demo UI that shows Stories when the flag is on for the user |

## How evaluation works

Rules are checked in this order, and the first match wins:

1. Unknown flag → off
2. Flag disabled → off
3. User ID is on the allow list → on
4. Role is on the allow list → on
5. No user ID → off
6. `murmur3(flagKey:userId) mod 100 < rolloutPercent` → on, otherwise off

Including the flag key in the hash means each flag gets its own spread of users.

## Design decisions

**Local evaluation.** The SDK keeps a snapshot of all flags in memory. Checks are fast and keep working with the last known configuration if the server goes down. The trade-off is that changes take a few seconds to arrive.

**Polling.** The SDK polls every 5 seconds and backs off up to 60 seconds on failure. This is simpler than holding streaming connections open.

**Versioned configuration.** Every change increments a version inside the same transaction, under a row lock (`SELECT ... FOR UPDATE`), so concurrent edits cannot lose an increment. The server's cache is refreshed only after commit.

**Safe default.** Until the SDK has fetched a configuration, every flag is off.

## SDK usage

```java
FeatureFlagClient client = new FeatureFlagClient(baseUrl, sdkKey);

boolean showStories = client.isEnabled("stories_enabled", userId, role);

client.close(); // on shutdown
```

## API overview

**management-server**

| Method | Path | Access |
|---|---|---|
| POST | `/auth/login`, `/auth/refresh`, `/auth/logout` | Public |
| GET, POST | `/admin/flags` | Admin |
| PUT, DELETE | `/admin/flags/{flagKey}` | Admin |
| GET | `/admin/flags/archived` | Admin |
| POST | `/admin/flags/{flagKey}/restore` | Admin |
| GET | `/sdk/config` | `X-SDK-Key` header |

**social-backend**

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout` | Public |
| GET | `/api/flags/evaluate?flagKey=...` | Signed-in user |

## Tech stack

Java 21, Spring Boot, Spring Security, Spring Data JPA, JWT, Guava, MySQL / TiDB Cloud, React, Vite, Docker, Render, Cloudflare Pages

## Running locally

You need Java 21, Maven, Node.js and MySQL. Create two empty databases.

**1. Configure.** Add a `.env` file in each backend folder.

| Variable | management-server | social-backend |
|---|:---:|:---:|
| `SPRING_PROFILES_ACTIVE=prod` (reads the DB variables below) | ✓ | ✓ |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | ✓ | ✓ |
| `JWT_SECRET` (long random string) | ✓ | ✓ |
| `SDK_KEY` (same value in both) | ✓ | ✓ |
| `ADMIN_PASSWORD` | ✓ | |
| `EMPLOYEE_PASSWORD` | | ✓ |
| `FLAG_SDK_BASE_URL=http://localhost:8080` | | ✓ |

**2. Install the SDK** from the repository root.

```bash
mvn -f flag-sdk/pom.xml clean install
```

**3. Start the backends**, each in its own terminal.

```bash
# Terminal 1 (port 8080)
cd management-server
mvn spring-boot:run
```

```bash
# Terminal 2 (port 8081)
cd social-backend
mvn spring-boot:run
```

**4. Start a frontend.**

```bash
cd frontend          # or social-frontend
npm install
npm run dev          # http://localhost:5173
```

CORS allows port `5173` only, so run one frontend at a time locally.

## Testing

Unit and integration tests for the SDK live in `flag-sdk/src/test`.

`rollout-test.mjs` checks a percentage rollout end to end with 100 users:

1. Enable `stories_enabled` and set the rollout to 20%.
2. Run `node rollout-test.mjs`. Set the `BASE_URL` environment variable to choose which social-backend it targets.
3. The enabled count should be close to 20, and identical on every rerun.

## Known limitations

- The server's configuration cache is per instance, so running several instances would need cache invalidation between them.
- The SDK does not yet log failed syncs.
- There is no audit log or rollback of flag changes.
