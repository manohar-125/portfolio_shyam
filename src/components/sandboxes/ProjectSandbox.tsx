import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wallet
} from "lucide-react";
import type { ProjectItem } from "../../types/portfolio";

interface ProjectSandboxProps {
  project: ProjectItem;
}

export function ProjectSandbox({ project }: ProjectSandboxProps) {
  const type = project.sandbox?.type;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3.5">
        <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
          {project.sandbox?.title || "Interactive Project Sandbox"}
        </div>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          {project.sandbox?.subtitle || "Interact with a live client-side simulation of this system."}
        </p>
      </div>

      {type === "rag-router" && <RagRouterSandbox />}
      {type === "expense-tracker" && <ExpenseTrackerSandbox />}
      {type === "rbac-api" && <RbacApiSandbox />}
      {type === "graph-coloring" && <GraphColoringSandbox />}
      {type === "workflow-stepper" && <WorkflowStepperSandbox />}
    </div>
  );
}

/* ==========================================================================
   1. HRMS AI — Hybrid RAG & Tool-Routing Simulator
   ========================================================================== */
interface RagScenario {
  id: string;
  query: string;
  route: "POLICY_RAG" | "HRMS_API_TOOL" | "VISION_API";
  cacheHit: boolean;
  source: string;
  latencyMs: number;
  response: string;
}

const RAG_SCENARIOS: RagScenario[] = [
  {
    id: "wfh",
    query: "What is the hybrid work-from-home policy?",
    route: "POLICY_RAG",
    cacheHit: true,
    source: "ChromaDB · HR_Policy_2026.pdf (chunk #14)",
    latencyMs: 12,
    response:
      "Full-time engineers may work remotely up to 2 days/week with manager approval. Core collaboration hours are 11:00–16:00 IST."
  },
  {
    id: "leave",
    query: "Check remaining earned leave for EMP-204",
    route: "HRMS_API_TOOL",
    cacheHit: false,
    source: "GET /hrms/v1/employees/204/leave-balance → Ollama Summary",
    latencyMs: 68,
    response:
      "EMP-204 currently has 11 earned leaves and 4 casual leaves available for FY 2026 (0 pending approval requests)."
  },
  {
    id: "plate",
    query: "Verify gate vehicle plate entry KA-01-MJ-4821",
    route: "VISION_API",
    cacheHit: false,
    source: "Vision ANPR API → HRMS Fleet Registry",
    latencyMs: 94,
    response:
      "Vehicle KA-01-MJ-4821 matched registered employee permit #FLT-089 (Authorized Entry · Gate 2)."
  }
];

function RagRouterSandbox() {
  const [selectedId, setSelectedId] = useState<string>("wfh");
  const [customQuery, setCustomQuery] = useState("");
  const [activeResult, setActiveResult] = useState<RagScenario>(RAG_SCENARIOS[0]);

  const runCustomQuery = () => {
    const q = customQuery.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (
      lower.includes("plate") ||
      lower.includes("vehicle") ||
      lower.includes("face") ||
      lower.includes("camera")
    ) {
      setActiveResult({
        id: "custom",
        query: q,
        route: "VISION_API",
        cacheHit: false,
        source: "Intent Router → Vision Detection API → Ollama",
        latencyMs: 88,
        response: `Routed "${q}" to Computer Vision detection pipeline and summarized structured detection metadata.`
      });
    } else if (
      lower.includes("leave") ||
      lower.includes("salary") ||
      lower.includes("emp") ||
      lower.includes("attendance")
    ) {
      setActiveResult({
        id: "custom",
        query: q,
        route: "HRMS_API_TOOL",
        cacheHit: false,
        source: "Tool Planner → Pydantic Validator → HRMS REST API",
        latencyMs: 61,
        response: `Validated tool parameters for "${q}", queried live HRMS REST endpoint, and synthesized response via Ollama.`
      });
    } else {
      setActiveResult({
        id: "custom",
        query: q,
        route: "POLICY_RAG",
        cacheHit: false,
        source: "Sentence-Transformers → ChromaDB Top-K Retrieval",
        latencyMs: 54,
        response: `Retrieved top policy chunks from ChromaDB for "${q}" and generated a grounded answer with source attribution.`
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
          1. Dispatch Sample Query to POST /chat
        </div>
        <div className="space-y-1.5">
          {RAG_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setSelectedId(sc.id);
                setActiveResult(sc);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                selectedId === sc.id && activeResult.id === sc.id
                  ? "border-[var(--accent)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="min-w-0 truncate">&ldquo;{sc.query}&rdquo;</span>
              <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                {sc.route}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-1 sm:flex-row">
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runCustomQuery()}
            placeholder="Or test a custom HR / policy / vision query..."
            className="min-h-[38px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={runCustomQuery}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Route</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
            <Database className="h-3.5 w-3.5" />
            <span>{activeResult.route}</span>
          </span>
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span
              className={`rounded border px-2 py-0.5 ${
                activeResult.cacheHit
                  ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              Redis: {activeResult.cacheHit ? "HIT" : "MISS → CACHED"}
            </span>
            <span className="text-[var(--text-muted)]">{activeResult.latencyMs} ms</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-primary)]">{activeResult.response}</p>
        <div className="break-words rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-[10px] text-[var(--text-secondary)]">
          Source: {activeResult.source}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. Expense Tracker v2 — Expo + NestJS + Prisma Budget Simulator
   ========================================================================== */
interface ExpenseEntry {
  id: string;
  category: "Food" | "Transport" | "Cloud";
  vendor: string;
  amount: number;
}

const BUDGET_LIMITS: Record<ExpenseEntry["category"], number> = {
  Food: 4000,
  Transport: 2500,
  Cloud: 3000
};

const INITIAL_EXPENSES: ExpenseEntry[] = [
  { id: "exp-1", category: "Food", vendor: "Swiggy", amount: 1450 },
  { id: "exp-2", category: "Transport", vendor: "Metro Pass", amount: 950 },
  { id: "exp-3", category: "Cloud", vendor: "GCP Billing", amount: 1800 }
];

function ExpenseTrackerSandbox() {
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [category, setCategory] = useState<ExpenseEntry["category"]>("Food");
  const [vendor, setVendor] = useState("Zomato");
  const [amount, setAmount] = useState(650);

  const totals = useMemo(() => {
    const map: Record<ExpenseEntry["category"], number> = {
      Food: 0,
      Transport: 0,
      Cloud: 0
    };
    expenses.forEach((e) => {
      map[e.category] += e.amount;
    });
    return map;
  }, [expenses]);

  const addExpense = () => {
    const cleanAmount = Math.max(50, Math.min(5000, amount));
    setExpenses((prev) => [
      {
        id: `exp-${Date.now()}`,
        category,
        vendor: vendor.trim() || "Vendor",
        amount: cleanAmount
      },
      ...prev
    ]);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
            1. Add Mobile Expense (POST /expenses)
          </span>
          <button
            type="button"
            onClick={() => setExpenses(INITIAL_EXPENSES)}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(["Food", "Transport", "Cloud"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[36px] rounded-lg border px-2 py-1.5 font-mono text-[11px] transition ${
                category === cat
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            placeholder="Vendor"
            aria-label="Expense vendor"
            className="min-h-[38px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none sm:col-span-6"
          />
          <input
            type="number"
            min={50}
            max={5000}
            step={50}
            value={amount}
            aria-label="Expense amount"
            onChange={(e) => setAmount(Number(e.target.value) || 0)}
            className="min-h-[38px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:outline-none sm:col-span-3"
          />
          <button
            type="button"
            onClick={addExpense}
            className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 sm:col-span-3"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Log</span>
          </button>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase text-[var(--text-muted)]">
            <Wallet className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>CategoryBudget Limits</span>
          </span>
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            {expenses.length} entries
          </span>
        </div>

        <div className="space-y-2">
          {(["Food", "Transport", "Cloud"] as const).map((cat) => {
            const spent = totals[cat];
            const limit = BUDGET_LIMITS[cat];
            const pct = Math.min(100, Math.round((spent / limit) * 100));
            const over = spent > limit;
            return (
              <div key={cat} className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[var(--text-primary)]">{cat}</span>
                  <span className={over ? "font-semibold text-amber-500" : "text-[var(--accent)]"}>
                    ₹{spent.toLocaleString("en-IN")} / ₹{limit.toLocaleString("en-IN")}
                    {over ? " (OVER)" : ""}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full transition-all duration-200 ${
                      over ? "bg-amber-500" : "bg-[var(--accent)]"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-h-24 space-y-1 overflow-y-auto border-t border-[var(--border-subtle)] pt-2">
          {expenses.slice(0, 3).map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]"
            >
              <span>
                {e.vendor} · <span className="text-[var(--text-muted)]">{e.category}</span>
              </span>
              <span className="text-[var(--text-primary)]">₹{e.amount.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3. Staff Sphere — RBAC & JDBC DAO Policy Tester
   ========================================================================== */
type CallerRole = "ADMIN" | "EMPLOYEE" | "GUEST";
type EndpointKey = "GET_EMPLOYEES" | "POST_EMPLOYEE" | "DELETE_EMPLOYEE";

const ENDPOINTS: { key: EndpointKey; method: string; path: string; requiredRole: string }[] = [
  { key: "GET_EMPLOYEES", method: "SELECT", path: "EmployeeDAO.findAll()", requiredRole: "ADMIN | EMP" },
  { key: "POST_EMPLOYEE", method: "INSERT", path: "EmployeeDAO.create(emp)", requiredRole: "ADMIN" },
  { key: "DELETE_EMPLOYEE", method: "DELETE", path: "EmployeeDAO.deleteById(104)", requiredRole: "ADMIN" }
];

function RbacApiSandbox() {
  const [role, setRole] = useState<CallerRole>("ADMIN");
  const [endpoint, setEndpoint] = useState<EndpointKey>("GET_EMPLOYEES");
  const [responseState, setResponseState] = useState<{
    status: number;
    statusText: string;
    latencyMs: number;
    body: unknown;
  }>({
    status: 200,
    statusText: "200 AUTHORIZED",
    latencyMs: 14,
    body: {
      auth: "jBCrypt.checkpw() -> MATCH",
      role: "ADMIN",
      sql: "SELECT emp_code, name, department, designation FROM employees WHERE status = 'active'",
      rows: 2
    }
  });

  const dispatchRequest = (nextRole = role, nextEndpoint = endpoint) => {
    const latencyMs = 11 + Math.floor(Math.random() * 14);

    if (nextRole === "GUEST") {
      setResponseState({
        status: 401,
        statusText: "401 UNAUTHORIZED",
        latencyMs,
        body: {
          error: "UNAUTHENTICATED_SESSION",
          message: "BCrypt login required against users table before invoking EmployeeDAO."
        }
      });
      return;
    }

    if (nextRole === "EMPLOYEE" && nextEndpoint !== "GET_EMPLOYEES") {
      setResponseState({
        status: 403,
        statusText: "403 FORBIDDEN",
        latencyMs,
        body: {
          error: "RBAC_DENIED",
          role: "EMPLOYEE",
          required: "ADMIN",
          message: "Employee role cannot execute INSERT/DELETE mutations in StaffSphere."
        }
      });
      return;
    }

    if (nextEndpoint === "GET_EMPLOYEES") {
      setResponseState({
        status: 200,
        statusText: "200 AUTHORIZED",
        latencyMs,
        body: {
          rbac: "ALLOWED",
          role: nextRole,
          jdbc: "PreparedStatement -> SELECT * FROM employees WHERE status = 'active'",
          rowsReturned: 2
        }
      });
      return;
    }

    if (nextEndpoint === "POST_EMPLOYEE") {
      setResponseState({
        status: 201,
        statusText: "201 INSERTED",
        latencyMs,
        body: {
          rbac: "ALLOWED",
          jdbc: "INSERT INTO employees (emp_code, name, email, department, salary) VALUES (?, ?, ?, ?, ?)",
          affectedRows: 1
        }
      });
      return;
    }

    setResponseState({
      status: 200,
      statusText: "200 DELETED",
      latencyMs,
      body: {
        rbac: "ALLOWED",
        jdbc: "DELETE FROM employees WHERE emp_id = ?",
        deletedEmpId: 104
      }
    });
  };

  const isSuccess = responseState.status >= 200 && responseState.status < 300;

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="font-mono text-[11px] uppercase text-[var(--text-muted)]">1. Caller Role</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(["ADMIN", "EMPLOYEE", "GUEST"] as CallerRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                dispatchRequest(r, endpoint);
              }}
              className={`min-h-[36px] rounded-lg border px-2 py-1.5 font-mono text-[11px] font-medium transition ${
                role === r
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="font-mono text-[11px] uppercase text-[var(--text-muted)]">2. DAO Operation</div>
        <div className="space-y-1.5">
          {ENDPOINTS.map((ep) => (
            <button
              key={ep.key}
              type="button"
              onClick={() => {
                setEndpoint(ep.key);
                dispatchRequest(role, ep.key);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left font-mono text-[11px] transition ${
                endpoint === ep.key
                  ? "border-[var(--accent)] bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="min-w-0 truncate">
                <span className="mr-1.5 font-semibold text-[var(--accent)]">{ep.method}</span>
                {ep.path}
              </span>
              <span className="shrink-0 text-[10px] text-[var(--text-muted)]">{ep.requiredRole}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => dispatchRequest(role, endpoint)}
          className="inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Execute DAO Query</span>
        </button>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold ${
              isSuccess ? "text-[var(--accent)]" : "text-amber-500"
            }`}
          >
            {isSuccess ? <ShieldCheck className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
            {responseState.statusText}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{responseState.latencyMs} ms</span>
        </div>
        <pre className="max-h-36 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)]">
          {JSON.stringify(responseState.body, null, 2)}
        </pre>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. University Timetable — Greedy Graph Coloring Simulator
   ========================================================================== */
const COURSES = [
  { id: "CS501", name: "Algorithms" },
  { id: "CS502", name: "DBMS" },
  { id: "CS503", name: "ML Lab" },
  { id: "CS504", name: "Operating Sys" },
  { id: "CS505", name: "Networks" }
];

const ALL_EDGES: [string, string][] = [
  ["CS501", "CS502"],
  ["CS501", "CS503"],
  ["CS502", "CS504"],
  ["CS503", "CS504"],
  ["CS504", "CS505"]
];

const SLOT_PALETTE = [
  { label: "Slot A · 09:00", badge: "border-emerald-500/40 bg-emerald-500/15 text-emerald-500" },
  { label: "Slot B · 11:00", badge: "border-sky-500/40 bg-sky-500/15 text-sky-500" },
  { label: "Slot C · 14:00", badge: "border-violet-500/40 bg-violet-500/15 text-violet-500" },
  { label: "Slot D · 16:00", badge: "border-amber-500/40 bg-amber-500/15 text-amber-500" }
];

function GraphColoringSandbox() {
  const [activeEdges, setActiveEdges] = useState<[string, string][]>(ALL_EDGES);

  const toggleEdge = (edge: [string, string]) => {
    const exists = activeEdges.some(
      ([a, b]) => (a === edge[0] && b === edge[1]) || (a === edge[1] && b === edge[0])
    );
    if (exists) {
      setActiveEdges(
        activeEdges.filter(
          ([a, b]) => !((a === edge[0] && b === edge[1]) || (a === edge[1] && b === edge[0]))
        )
      );
    } else {
      setActiveEdges([...activeEdges, edge]);
    }
  };

  const coloring = useMemo(() => {
    const adj: Record<string, Set<string>> = {};
    COURSES.forEach((c) => {
      adj[c.id] = new Set();
    });
    activeEdges.forEach(([u, v]) => {
      adj[u]?.add(v);
      adj[v]?.add(u);
    });

    const sorted = [...COURSES].sort((a, b) => adj[b.id].size - adj[a.id].size);
    const assigned: Record<string, number> = {};

    sorted.forEach((course) => {
      const used = new Set<number>();
      adj[course.id].forEach((nbr) => {
        if (assigned[nbr] !== undefined) used.add(assigned[nbr]);
      });
      let color = 0;
      while (used.has(color)) color += 1;
      assigned[course.id] = color;
    });

    const clashes = activeEdges.filter(([u, v]) => assigned[u] === assigned[v]).length;
    const totalColors = new Set(Object.values(assigned)).size;

    return { assigned, clashes, totalColors };
  }, [activeEdges]);

  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
            1. Toggle Shared Conflicts
          </span>
          <button
            type="button"
            onClick={() => setActiveEdges(ALL_EDGES)}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_EDGES.map((edge) => {
            const on = activeEdges.some(([a, b]) => a === edge[0] && b === edge[1]);
            return (
              <button
                key={`${edge[0]}-${edge[1]}`}
                type="button"
                onClick={() => toggleEdge(edge)}
                className={`min-h-[32px] rounded-md border px-2 py-1 font-mono text-[11px] transition ${
                  on
                    ? "border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {edge[0]} ↔ {edge[1]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
            2. Conflict-Free Schedule
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {coloring.totalColors} Slots · {coloring.clashes} Clashes
          </span>
        </div>

        <div className="space-y-1.5">
          {COURSES.map((c) => {
            const slotIdx = coloring.assigned[c.id] ?? 0;
            const slotStyle = SLOT_PALETTE[slotIdx % SLOT_PALETTE.length];
            return (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5"
              >
                <div className="min-w-0 truncate">
                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {c.id}
                  </span>
                  <span className="ml-2 text-xs text-[var(--text-secondary)]">{c.name}</span>
                </div>
                <span className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] ${slotStyle.badge}`}>
                  {slotStyle.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   5. DriveEase — License Workflow State Machine Stepper
   ========================================================================== */
const WORKFLOW_STATES = [
  {
    step: "01",
    name: "Application & Document Upload",
    actor: "Applicant",
    precondition: "Candidate registers via MERN auth and uploads identity/age proof."
  },
  {
    step: "02",
    name: "Supervisor Verification",
    actor: "Supervisor",
    precondition: "Supervisor reviews candidate documents and unlocks proctored learner test."
  },
  {
    step: "03",
    name: "Proctored Learner Test",
    actor: "Applicant",
    precondition: "Automated MCQ assessment scored via Express API with pass threshold."
  },
  {
    step: "04",
    name: "Practical Road Evaluation",
    actor: "Supervisor",
    precondition: "Supervisor rates road test categories and commits assessment results."
  },
  {
    step: "05",
    name: "PDF License Issued",
    actor: "Admin",
    precondition: "Admin approves final candidate status and triggers PDF license generation."
  }
];

function WorkflowStepperSandbox() {
  const [currentIdx, setCurrentIdx] = useState(1);
  const [flagged, setFlagged] = useState(false);

  const current = WORKFLOW_STATES[currentIdx];

  return (
    <div className="space-y-3">
      <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        {WORKFLOW_STATES.map((st, idx) => {
          const isCurrent = idx === currentIdx;
          const isDone = idx < currentIdx;

          return (
            <button
              key={st.step}
              type="button"
              onClick={() => {
                setFlagged(false);
                setCurrentIdx(idx);
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                isCurrent
                  ? flagged
                    ? "border-amber-500/60 bg-amber-500/10"
                    : "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : isDone
                  ? "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-muted)]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {st.step}
                </span>
                <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {st.name}
                </span>
              </div>
              <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                {st.actor}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
            Active State Guard
          </span>
          {flagged && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-500">
              <AlertTriangle className="h-3.5 w-3.5" />
              Re-upload Requested
            </span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          {flagged
            ? "Exception branch triggered: Applicant notified to re-submit readable identity proof before progressing."
            : current.precondition}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            disabled={currentIdx >= WORKFLOW_STATES.length - 1}
            onClick={() => {
              setFlagged(false);
              setCurrentIdx((i) => Math.min(WORKFLOW_STATES.length - 1, i + 1));
            }}
            className="min-h-[36px] rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Advance State →
          </button>
          <button
            type="button"
            onClick={() => setFlagged((f) => !f)}
            className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-amber-500/50"
          >
            {flagged ? "Clear Exception" : "Simulate Exception"}
          </button>
          <button
            type="button"
            onClick={() => {
              setFlagged(false);
              setCurrentIdx(0);
            }}
            className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
