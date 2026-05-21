import type { ModuleContent } from "@/lib/types";

export const postgres: ModuleContent = {
  slug: "postgres",
  title: "Postgres at Scale",
  emoji: "🐘",
  oneLineWhy: "Hamming's primary OLTP store. Be able to talk indexes, connection pooling, JSONB, and partitioning fluently.",
  estimatedMinutes: 30,
  role: "backend",
  theory: [
    {
      heading: "Why Postgres is the default",
      body: `Postgres is the right default OLTP database for almost everything: rich SQL, MVCC for concurrency, JSONB for semi-structured data, GIN/GiST/BRIN for non-B-tree workloads, range types, full-text search, extensions (PostGIS, pg_vector, pg_partman, TimescaleDB), strong replication.

For Hamming-shape data:
- **Call records**: structured rows; many writes per second; long-tail reads (joins for dashboards).
- **Eval results**: JSON-shaped — variable rubric → JSONB column.
- **Aggregates**: per-customer, per-scenario rollups → materialized views or summary tables.
- **Transcripts**: often live in S3 with metadata in Postgres.

You'd put audio bytes in S3, not Postgres. Reference them by URI.`,
    },
    {
      heading: "Connection pooling — PgBouncer",
      body: `Postgres backend connections are heavy: each one is its own OS process. Application code that opens a connection per request will exhaust max_connections quickly.

Patterns:
- **App-side pool** — e.g. \`pg\` Node module, SQLAlchemy. Holds N connections reused across requests. Good for low/mid scale.
- **PgBouncer** — external pooler that multiplexes M application connections onto a smaller pool of N real DB connections. Required at high scale.

PgBouncer pool modes:
- **session** — one app connection holds one DB connection until app disconnects. Safe for everything but doesn't multiplex.
- **transaction** — one DB connection per app *transaction*. Highest multiplex ratio. Cannot use session-level features (LISTEN/NOTIFY, prepared statements without care, advisory locks across statements). Most common production choice.
- **statement** — per statement. Strictest. Disables transactions; rarely used.

**Gotcha**: with transaction-mode pooling, Postgres prepared statements can break if the app reuses a name across connections. Either disable prepared statements, use named-statement IDs that include a session token, or use a driver that handles it (e.g. node-postgres "no prepared statements" mode).`,
    },
    {
      heading: "Indexes — the actual lookup",
      body: `Indexes are the make-or-break of Postgres performance. Know the types.

**B-tree** — default. Ordered. Good for equality and range. Most queries.

**Hash** — equality only; rarely needed; B-tree is usually fine.

**GIN** (Generalized Inverted Index) — used for:
- Full-text search (\`tsvector\`).
- JSONB containment (\`@>\`, \`?\`).
- Array membership (\`<@\`, \`@>\`, \`&&\`).

**GiST** (Generalized Search Tree) — used for:
- Range types, geometry, full-text, fuzzy.
- Nearest-neighbor with KNN-GiST.

**BRIN** (Block Range Index) — tiny indexes for very large tables ordered by time (event logs). Indexes summary per block.

**Composite indexes** — match the query's leading-column order. Index on (a, b, c) supports queries filtering by a, by (a, b), or by (a, b, c) — but not by b alone.

**Covering indexes (INCLUDE)** — extra columns stored in the index without being part of the key. Enables index-only scans.

**Partial indexes** — \`WHERE\` clause on the index. \`CREATE INDEX ... WHERE deleted_at IS NULL\` is the classic pattern; index much smaller.

**EXPLAIN ANALYZE** is the workflow. Read it carefully:
- Seq Scan on a big table → missing index.
- Sort spilling to disk → \`work_mem\` too small.
- Estimated vs actual rows off by 100× → bad statistics; run \`ANALYZE\`.
- Hash Join with big build side → consider sort-merge or different plan.`,
    },
    {
      heading: "JSONB — when and how",
      body: `JSONB is binary JSON: parsed once on insert, fast querying, GIN-indexable. Two main use cases:

1. **Schema flexibility** — eval rubrics where the shape varies per customer.
2. **Sparse columns** — many possible fields, most rows use few of them.

Querying:
\`\`\`
-- contains
SELECT * FROM results WHERE rubric @> '{"compliance": true}';

-- key exists
SELECT * FROM results WHERE rubric ? 'compliance';

-- path navigation
SELECT rubric->'criteria'->>'identity' FROM results;
\`\`\`

Indexing:
\`\`\`
CREATE INDEX ON results USING GIN (rubric jsonb_path_ops);
\`\`\`

**jsonb_path_ops** indexes containment queries only (\`@>\`) and is much smaller than default GIN. Pick based on your query mix.

**When NOT to use JSONB**:
- Fields you query/aggregate constantly — promote them to real columns.
- Heavy multi-row joins on JSON fields — relational design will be faster.

Hamming pattern: per-call \`metadata\` JSONB column for variable customer-specific tags; structured columns for everything you analyze (pass rate, duration, customer_id).`,
    },
    {
      heading: "Partitioning",
      body: `When a table grows to 100M+ rows and reads are time-bounded (e.g. dashboards always filter "last 30 days"), partition.

**Range partitioning** by time:
\`\`\`
CREATE TABLE calls (
  id uuid, customer_id uuid, created_at timestamptz, ...
) PARTITION BY RANGE (created_at);

CREATE TABLE calls_2026_05 PARTITION OF calls
  FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
\`\`\`

Postgres prunes partitions at query time: \`WHERE created_at > now() - interval '7 days'\` only touches recent partitions.

**Tools**: \`pg_partman\` automates partition creation and old-partition retention. Drop a partition = instant data deletion (vs slow DELETE).

**Trade-offs**:
- DDL is more complex.
- Cross-partition unique constraints require constraint exclusion + careful key choice.
- Foreign keys to partitioned tables have limits.

For Hamming: partition calls by month, evals by month. Retention: drop partitions older than 12 months (or as customer plan dictates).`,
    },
    {
      heading: "MVCC, vacuum, and dead tuples",
      body: `Postgres uses MVCC: updates and deletes don't overwrite, they write a new tuple and mark the old one dead. \`VACUUM\` cleans dead tuples; \`VACUUM ANALYZE\` also refreshes statistics.

**Bloat**: heavy update workloads can leave tables with 50%+ dead tuples → bad cache behavior, big indexes, slow queries.

**Autovacuum** runs in the background but with conservative defaults. For high-update tables, tune per-table:
\`\`\`
ALTER TABLE calls SET (
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_vacuum_cost_limit = 1000
);
\`\`\`

**\`pg_repack\`** rewrites a table without an exclusive lock. Useful for one-off bloat cleanup in production.

**Transaction ID wraparound**: every 2 billion transactions, vacuum must run a "freezing" pass. If it falls behind too long, Postgres goes read-only. Monitor age(datfrozenxid).`,
    },
    {
      heading: "Replication and read replicas",
      body: `**Streaming replication**: primary ships WAL (Write-Ahead Log) to replicas; replicas replay it. Replicas can serve read traffic.

**Synchronous** (commit waits for replica ack) vs **asynchronous** (don't wait). Sync gives stronger durability; async gives lower commit latency.

**Logical replication** ships row-level changes (not WAL bytes). Useful for cross-version migrations, partial table replication, and CDC pipelines.

**Failover**:
- Hot standby promoted to primary; old primary fenced.
- Use a managed service (RDS, Aurora, Crunchy, Supabase) or run patroni / repmgr yourself.

**Read replica patterns**:
- Hot replicas serve heavy read queries (dashboards, exports).
- App routes reads via a router (Pgpool, ProxySQL, app-side logic).
- Mind replication lag: reads may be seconds stale; don't read-your-own-writes on replicas without care.`,
    },
    {
      heading: "Row-Level Security (RLS)",
      body: `RLS lets you enforce per-row authorization in the database, regardless of the app code.

\`\`\`
ALTER TABLE calls ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON calls
  USING (customer_id = current_setting('app.customer_id')::uuid);
\`\`\`

App sets \`app.customer_id\` per request (per session); Postgres enforces.

Pros: defense in depth (a bug in app code can't leak another tenant's data).
Cons: query plans get more complex; subtle perf cliffs; testing complexity.

Supabase users see RLS daily. For a multi-tenant SaaS like Hamming, RLS is plausible. Worth being able to discuss.`,
    },
  ],
  analogies: [
    {
      title: "PgBouncer = phone receptionist patching calls to specialists",
      analogy: "The receptionist's job isn't to answer questions — it's to make sure each caller only ties up a specialist for the seconds they actually need them. 1000 callers can share 50 specialists if the receptionist is good. Transaction-mode pooling.",
      technicalMap: "App connects to PgBouncer. PgBouncer hands the app a real DB connection only for the duration of a transaction. 10:1 multiplex is common.",
    },
    {
      title: "B-tree vs GIN = phonebook vs hashtag search",
      analogy: "B-tree is a phonebook: alphabetized lookups, range scans, sorted iteration. GIN is hashtag search: 'show me every post that contains #travel'. Each tool for a different query shape.",
      technicalMap: "B-tree for equality/range/sort on ordered columns. GIN for containment in JSONB, arrays, full-text. GiST for ranges, geometry, fuzzy.",
    },
    {
      title: "JSONB = a backpack inside your filing cabinet",
      analogy: "The filing cabinet (table) is structured: tax records here, contracts there. The backpack (JSONB column) holds anything you didn't bother categorizing. Sometimes you check what's in it; sometimes you ignore it. Don't put your tax records in the backpack — they belong in their own folder.",
      technicalMap: "Use JSONB for sparse, schema-flexible fields. Promote frequently-queried fields to real columns.",
    },
    {
      title: "Partitioning = each year of receipts in a separate box",
      analogy: "When the IRS asks for 2024 receipts, you grab one box. If they're all in one giant box, you dig through everything. Partition pruning is just opening the right box.",
      technicalMap: "Range-partition by created_at by month; queries with `WHERE created_at` predicates prune to a few partitions.",
    },
    {
      title: "MVCC = paper trail where you never erase, only mark old",
      analogy: "Update isn't erase-and-write — it's 'mark this row as historic; write a new current row'. Vacuum is the janitor who eventually sweeps up the historic rows. If the janitor falls behind, the file cabinet bloats.",
      technicalMap: "Updates/deletes leave dead tuples. VACUUM reclaims. Autovacuum is the background janitor; tune per-table for high-update tables.",
    },
  ],
  examples: [
    {
      title: "Calls table — schema sketch",
      description: "Time-partitioned calls table with JSONB metadata and key indexes.",
      code: `CREATE TABLE calls (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id   uuid NOT NULL,
  scenario_id   uuid,
  campaign_id   uuid,
  status        text NOT NULL,
  duration_ms   integer,
  passed        boolean,
  score         numeric(4, 3),
  metadata      jsonb NOT NULL DEFAULT '{}',
  audio_uri     text,
  created_at    timestamptz NOT NULL DEFAULT now()
) PARTITION BY RANGE (created_at);

CREATE INDEX calls_customer_created_idx
  ON calls (customer_id, created_at DESC);

CREATE INDEX calls_metadata_gin
  ON calls USING GIN (metadata jsonb_path_ops);

CREATE INDEX calls_failed_recent_idx
  ON calls (customer_id, created_at DESC)
  WHERE passed = false;`,
      language: "sql",
    },
    {
      title: "EXPLAIN ANALYZE — interpreting a slow query",
      description: "Sample plan output and what to look for.",
      code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM calls
WHERE customer_id = '...' AND created_at > now() - interval '7 days';

-- Look for:
-- ✗ Seq Scan on calls         (no index — bad)
-- ✓ Index Scan using calls_customer_created_idx
-- ✓ Buffers: shared hit=42     (cache hits — good)
-- ✗ rows=... actual=...        (huge mismatch → run ANALYZE)
-- ✗ Sort Method: external merge Disk  (work_mem too small)`,
      language: "sql",
    },
    {
      title: "PgBouncer config (transaction mode)",
      description: "Realistic pgbouncer.ini for a Python/Node app with high concurrency.",
      code: `[databases]
hamming = host=db.internal port=5432 dbname=hamming pool_size=40

[pgbouncer]
listen_addr = *
listen_port = 6432
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 2000
default_pool_size = 40
reserve_pool_size = 5
server_idle_timeout = 60`,
      language: "ini",
    },
    {
      title: "RLS policy for multi-tenant calls",
      description: "App sets app.customer_id per session; policy enforces isolation.",
      code: `ALTER TABLE calls ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_select ON calls FOR SELECT
  USING (customer_id = current_setting('app.customer_id')::uuid);

CREATE POLICY tenant_insert ON calls FOR INSERT
  WITH CHECK (customer_id = current_setting('app.customer_id')::uuid);

-- In app code, per request:
SET LOCAL app.customer_id = '00000000-0000-0000-0000-000000000123';`,
      language: "sql",
    },
  ],
  quiz: [
    {
      id: "pg-q1",
      question: "Why is transaction-mode PgBouncer pooling the most common production choice?",
      options: [
        "It's the only mode supported by Postgres",
        "Highest multiplex ratio (app connections : DB connections), reusing DB connections per transaction",
        "It's the only mode that supports SSL",
        "It's the safest for prepared statements",
      ],
      correctIndex: 1,
      explanation: "Transaction-mode multiplexes many app connections onto few DB connections, reused per transaction. Statement-mode is too strict for most apps; session-mode doesn't multiplex.",
      difficulty: "medium",
    },
    {
      id: "pg-q2",
      question: "Which index type is best for JSONB containment queries (`@>`)?",
      options: ["B-tree", "Hash", "GIN with jsonb_path_ops", "BRIN"],
      correctIndex: 2,
      explanation: "GIN with jsonb_path_ops is smaller than default GIN and tuned for containment. Default GIN supports more operators but at larger size.",
      difficulty: "medium",
    },
    {
      id: "pg-q3",
      question: "What does MVCC mean for an UPDATE in Postgres?",
      options: [
        "UPDATE overwrites the row in place",
        "UPDATE writes a new tuple and marks the old one dead; VACUUM later reclaims dead tuples",
        "UPDATE is logged but not durable until checkpoint",
        "UPDATE blocks all readers until commit",
      ],
      correctIndex: 1,
      explanation: "Multi-Version Concurrency Control: writers never block readers. Old tuple versions accumulate as 'dead' until VACUUM cleans them. High-update tables need autovacuum tuned.",
      difficulty: "easy",
    },
    {
      id: "pg-q4",
      question: "Why range-partition a calls table by created_at?",
      options: [
        "Enables Postgres to prune partitions in time-bounded queries, fast partition drops for retention, and lower index overhead",
        "Required for replication",
        "Required for JSONB",
        "Improves write throughput by 100x",
      ],
      correctIndex: 0,
      explanation: "Partition pruning skips irrelevant partitions; dropping an old partition is instant (vs slow DELETE); per-partition indexes are smaller and faster.",
      difficulty: "medium",
    },
    {
      id: "pg-q5",
      question: "RLS in a multi-tenant app — what's the main benefit?",
      options: [
        "Faster queries",
        "Defense in depth: the database enforces tenant isolation regardless of app bugs",
        "Smaller indexes",
        "Lower disk usage",
      ],
      correctIndex: 1,
      explanation: "Row-Level Security makes the database the final arbiter of who can see what row. A bug in app code can't leak another tenant's data because Postgres filters at query time.",
      difficulty: "medium",
    },
    {
      id: "pg-q6",
      question: "EXPLAIN ANALYZE shows 'Sort Method: external merge Disk'. What's the likely fix?",
      options: [
        "Add an index",
        "Increase work_mem so the sort can stay in memory",
        "Switch to JSONB",
        "Run VACUUM",
      ],
      correctIndex: 1,
      explanation: "Postgres spills sorts to disk when they exceed work_mem. Bumping work_mem (per-query SET or globally) lets the sort run in memory.",
      difficulty: "hard",
    },
    {
      id: "pg-q7",
      question: "A common gotcha when using prepared statements with transaction-mode PgBouncer?",
      options: [
        "Prepared statements always crash PgBouncer",
        "Different transactions land on different backends; prepared-statement names may not exist on the new backend",
        "Prepared statements force session-mode pooling",
        "Prepared statements always require encryption",
      ],
      correctIndex: 1,
      explanation: "In transaction-mode, your transaction may land on a different backend than the one that prepared the statement. Either disable prepared statements, use names tied to the connection, or use a driver that handles it (node-postgres pg-prepared-statement workarounds).",
      difficulty: "hard",
    },
  ],
  systemDesigns: [
    {
      id: "pg-sd-1",
      title: "Design the data model for Hamming's calls + evals",
      prompt: "Model the schema for storing voice agent calls, their transcripts/audio, and eval results. Must support: per-customer dashboards over last 30 days; per-call drill-down with all spans; rollups by scenario; 12-month retention; multi-tenant isolation.",
      hints: [
        "Where does audio live?",
        "What's the granularity of eval rows?",
        "How do you handle the 'last 30 days' dashboard query at 10M+ rows?",
      ],
      scaffold: [
        "Tables: `customers`, `agents`, `scenarios`, `campaigns`, `calls`, `eval_runs`, `eval_results`, `criteria`.",
        "`calls`: partitioned monthly by `created_at`. Hot columns: customer_id, scenario_id, campaign_id, duration_ms, passed, score, metadata (JSONB), audio_uri (S3), transcript_uri (S3). Indexes: (customer_id, created_at DESC), GIN on metadata, partial index on passed=false.",
        "`eval_results`: one row per (call, criterion). Per-call fanout. Columns: call_id, criterion_id, passed, confidence, rationale (text), evidence (JSONB). Index: (call_id), (criterion_id, passed).",
        "Audio + transcripts: stored in S3 (or compatible). Postgres holds only URIs. Lifecycle: standard 7 days → IA 90 days → Glacier 1y → delete at 13 months.",
        "Spans (from OTel) NOT in Postgres — they live in ClickHouse/SigNoz. Postgres `calls.trace_id` is the cross-link.",
        "Rollups: materialized view `customer_daily_pass_rate` refreshed every 5 min. Fast for dashboards.",
        "Retention: `pg_partman` drops monthly partitions older than 12 months. S3 lifecycle deletes correspondingly.",
        "Multi-tenant isolation: RLS policy on every table; app sets `app.customer_id` per request. Bonus defense beyond app-level filters.",
        "Connection pool: PgBouncer transaction-mode in front; app uses node-pg or asyncpg pools per worker. Prepared-statement caveat handled by driver.",
      ],
      followups: [
        "How do you support a customer demanding 7-year retention?",
        "How do you handle a runaway export query that locks the DB?",
        "What if the customer asks for self-serve data deletion (GDPR)?",
      ],
    },
  ],
  readAloud: [
    "Postgres is the right default OLTP database. MVCC for concurrency, JSONB for semi-structured data, GIN, GiST, and BRIN for non-B-tree workloads, strong replication, mature extensions.",
    "PgBouncer in transaction mode multiplexes many application connections onto few real database connections. Required at scale.",
    "B-tree for equality and range. GIN for JSONB containment, array membership, and full-text. GiST for ranges and geometry. BRIN for huge time-ordered tables.",
    "Partial indexes are the secret weapon: index only the rows that matter. `WHERE deleted_at IS NULL` is the canonical pattern.",
    "Use JSONB for sparse, schema-flexible fields. Promote frequently-queried fields to real columns.",
    "Range-partition by time when tables grow into the hundreds of millions of rows. pg_partman automates partition lifecycle.",
    "MVCC means updates and deletes leave dead tuples. Autovacuum is the janitor. Tune per-table for high-update workloads.",
    "Row-level security is defense in depth for multi-tenant SaaS. The database enforces isolation regardless of app bugs.",
  ],
  flashcards: [
    { id: "pg-fc-1", module: "postgres", front: "PgBouncer pool modes?", back: "session (one app conn = one DB conn until disconnect), transaction (per transaction — highest multiplex), statement (per statement — strictest, disables transactions). Transaction is the production default." },
    { id: "pg-fc-2", module: "postgres", front: "GIN vs GiST vs BRIN?", back: "GIN: inverted index for JSONB containment, arrays, full-text. GiST: trees for ranges, geometry, fuzzy, KNN. BRIN: tiny indexes for huge time-ordered tables (block range)." },
    { id: "pg-fc-3", module: "postgres", front: "When is a partial index a good idea?", back: "When a small subset of rows is repeatedly queried (e.g. `WHERE deleted_at IS NULL`, `WHERE passed = false`). Index is much smaller and faster." },
    { id: "pg-fc-4", module: "postgres", front: "What's MVCC and why does VACUUM matter?", back: "MVCC keeps multiple versions of a row so readers never block writers. UPDATE/DELETE leave dead tuples. VACUUM reclaims them. Without vacuum, tables bloat and queries slow down." },
    { id: "pg-fc-5", module: "postgres", front: "When to range-partition?", back: "Time-bounded tables with 100M+ rows where queries filter by time and retention is bounded. Partition pruning + fast partition drops are the wins." },
    { id: "pg-fc-6", module: "postgres", front: "RLS quick definition?", back: "Row-Level Security: per-row authorization enforced by the database via policy expressions. App sets a session variable (customer_id) per request; policies use it to filter. Defense in depth." },
    { id: "pg-fc-7", module: "postgres", front: "JSONB indexing variant for containment queries?", back: "GIN with jsonb_path_ops — smaller and faster than default GIN for `@>` containment queries. Default GIN supports more operators but is bigger." },
    { id: "pg-fc-8", module: "postgres", front: "Transaction-mode PgBouncer + prepared statements gotcha?", back: "Prepared-statement name is bound to a backend connection. Next transaction may land on a different backend that doesn't know the name → error. Mitigate: disable prepared statements, or driver-side prepared-statement caching keyed by backend." },
  ],
};
