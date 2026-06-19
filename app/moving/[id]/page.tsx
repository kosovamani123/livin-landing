"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateMoveTimeline, type TaskCategory, type TaskPriority, type TaskTiming } from "@/lib/moving";

const CATEGORY_ICONS: Record<TaskCategory, string> = {
  "Utilities & Services": "⚡",
  "Government & Legal": "🏛️",
  "Financial": "💰",
  "Home Setup": "🏠",
  "School & Family": "🎒",
  "Health & Medical": "🏥",
  "Moving Day": "📦",
  "Neighbors & Community": "👋",
};

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  Critical: "text-red-400 border-red-500/30 bg-red-500/10",
  High: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Medium: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Low: "text-white/35 border-white/10 bg-white/5",
};

const TIMING_ORDER: TaskTiming[] = ["Before Move", "Move Day", "Week 1", "Week 2–4", "Month 2–3"];

const TIMING_COLOR: Record<TaskTiming, string> = {
  "Before Move": "text-red-400",
  "Move Day": "text-amber-400",
  "Week 1": "text-[#2E86AB]",
  "Week 2–4": "text-purple-400",
  "Month 2–3": "text-emerald-400",
};

export default function MovingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);

  const [activeTab, setActiveTab] = useState<"tasks" | "utilities" | "providers" | "budget" | "state">("tasks");
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<TaskCategory | "All">("All");
  const [filterPriority, setFilterPriority] = useState<TaskPriority | "All">("All");
  const [filterTiming, setFilterTiming] = useState<TaskTiming | "All">("All");
  const [search, setSearch] = useState("");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📦</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/moving" className="text-[#2E86AB] hover:underline">← Back</Link>
        </div>
      </div>
    );
  }

  const timeline = generateMoveTimeline(property);

  const filteredTasks = useMemo(() => {
    return timeline.tasks.filter(t => {
      if (filterCategory !== "All" && t.category !== filterCategory) return false;
      if (filterPriority !== "All" && t.priority !== filterPriority) return false;
      if (filterTiming !== "All" && t.timing !== filterTiming) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [timeline.tasks, filterCategory, filterPriority, filterTiming, search]);

  const tasksByTiming = TIMING_ORDER.map(timing => ({
    timing,
    tasks: filteredTasks.filter(t => t.timing === timing),
  })).filter(g => g.tasks.length > 0);

  const completedCount = completedTasks.size;
  const totalCount = timeline.totalTasks;
  const progress = Math.round((completedCount / totalCount) * 100);

  const criticalRemaining = timeline.tasks.filter(t => t.priority === "Critical" && !completedTasks.has(t.id)).length;

  const tabs = [
    { id: "tasks", label: "Task Tracker" },
    { id: "utilities", label: "Utilities Setup" },
    { id: "providers", label: "Local Providers" },
    { id: "budget", label: "Moving Budget" },
    { id: "state", label: `${property.state} State Guide` },
  ] as const;

  const categories = Array.from(new Set(timeline.tasks.map(t => t.category))) as TaskCategory[];
  const totalUtilityCost = timeline.utilities.reduce((s, u) => s + u.avgMonthlyCost, 0);
  const totalBudgetLow = timeline.costSummary.reduce((s, c) => s + c.low, 0);
  const totalBudgetHigh = timeline.costSummary.reduce((s, c) => s + c.high, 0);

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/moving" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto flex items-center gap-3">
            {criticalRemaining > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full border text-red-400 border-red-500/30 bg-red-500/10 font-medium">
                {criticalRemaining} Critical Remaining
              </span>
            )}
            <span className="text-xs text-white/40">{completedCount}/{totalCount} done</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-48 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10 text-white font-bold text-xl">${property.price.toLocaleString()}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-1">{property.city}, {property.state} {property.zip}</p>
              <div className="flex gap-4 text-xs text-white/40 mb-4">
                <span>Close: {timeline.closeDate}</span>
                <span>·</span>
                <span>Move-in: {timeline.moveDate}</span>
              </div>
              {/* Progress */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/50">Setup Progress</span>
                  <span className="text-white font-medium">{progress}% · {completedCount} of {totalCount} tasks</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#2E86AB] to-emerald-400 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>
            {/* KPI cards */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-red-400">{criticalRemaining}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Critical Left</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{timeline.estimatedSetupHours}h</div>
                <div className="text-white/35 text-[10px] mt-0.5">Est. Total</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-[#2E86AB]">${totalUtilityCost}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Mo. Utilities</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{timeline.stateSpecificNotes.length}</div>
                <div className="text-white/35 text-[10px] mt-0.5">{property.state} Notes</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-wrap border-b border-white/5">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
                activeTab === tab.id ? "text-[#2E86AB] border-[#2E86AB]" : "text-white/40 border-transparent hover:text-white/70"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TASKS TAB ── */}
        {activeTab === "tasks" && (
          <div className="grid md:grid-cols-4 gap-5">
            {/* Filters sidebar */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 space-y-4">
                <div>
                  <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Search</div>
                  <input type="text" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#2E86AB]/40 transition-colors" />
                </div>
                <div>
                  <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Category</div>
                  <div className="space-y-1">
                    <button onClick={() => setFilterCategory("All")}
                      className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterCategory === "All" ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                      All Categories
                    </button>
                    {categories.map(cat => (
                      <button key={cat} onClick={() => setFilterCategory(cat)}
                        className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterCategory === cat ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                        {CATEGORY_ICONS[cat]} {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Priority</div>
                  <div className="space-y-1">
                    {(["All", "Critical", "High", "Medium", "Low"] as const).map(p => (
                      <button key={p} onClick={() => setFilterPriority(p)}
                        className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterPriority === p ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Timing</div>
                  <div className="space-y-1">
                    <button onClick={() => setFilterTiming("All")}
                      className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterTiming === "All" ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                      All Timing
                    </button>
                    {TIMING_ORDER.map(t => (
                      <button key={t} onClick={() => setFilterTiming(t)}
                        className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterTiming === t ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                {(filterCategory !== "All" || filterPriority !== "All" || filterTiming !== "All" || search) && (
                  <button onClick={() => { setFilterCategory("All"); setFilterPriority("All"); setFilterTiming("All"); setSearch(""); }}
                    className="w-full text-xs text-white/30 hover:text-white/60 transition-colors py-1">
                    Reset filters
                  </button>
                )}
              </div>

              {/* Category progress */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest mb-3">By Category</div>
                {categories.map(cat => {
                  const catTasks = timeline.tasks.filter(t => t.category === cat);
                  const catDone = catTasks.filter(t => completedTasks.has(t.id)).length;
                  return (
                    <div key={cat} className="mb-2.5">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-white/40">{CATEGORY_ICONS[cat]} {cat}</span>
                        <span className="text-white/30">{catDone}/{catTasks.length}</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                        <div className="h-full rounded-full bg-[#2E86AB]" style={{ width: `${(catDone / catTasks.length) * 100}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Task list */}
            <div className="md:col-span-3 space-y-5">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12 text-white/30">No tasks match your filters.</div>
              ) : (
                tasksByTiming.map(group => (
                  <div key={group.timing}>
                    <div className={`text-xs font-semibold uppercase tracking-widest mb-3 ${TIMING_COLOR[group.timing]}`}>
                      {group.timing} · {group.tasks.filter(t => !completedTasks.has(t.id)).length} remaining
                    </div>
                    <div className="space-y-2">
                      {group.tasks.map(task => {
                        const done = completedTasks.has(task.id);
                        return (
                          <div key={task.id}
                            className={`p-4 rounded-xl border transition-all ${done ? "bg-white/[0.01] border-white/[0.03] opacity-50" : "bg-white/[0.02] border-white/5 hover:border-white/10"}`}>
                            <div className="flex items-start gap-3">
                              <button onClick={() => setCompletedTasks(prev => {
                                const next = new Set(prev);
                                done ? next.delete(task.id) : next.add(task.id);
                                return next;
                              })}
                                className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${done ? "border-emerald-400 bg-emerald-400" : "border-white/20 hover:border-white/40"}`}>
                                {done && <span className="text-black text-[9px] font-bold">✓</span>}
                              </button>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap mb-1">
                                  <span className={`text-sm font-medium ${done ? "line-through text-white/30" : "text-white"}`}>{task.title}</span>
                                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${PRIORITY_STYLE[task.priority]}`}>{task.priority}</span>
                                  <span className="text-[10px] text-white/25">{CATEGORY_ICONS[task.category]} {task.category}</span>
                                  {task.stateSpecific && <span className="text-[10px] text-purple-400">📍 {property.state}-specific</span>}
                                </div>
                                <p className={`text-xs leading-relaxed mb-2 ${done ? "text-white/20" : "text-white/45"}`}>{task.description}</p>
                                {task.tips && !done && (
                                  <div className="flex items-start gap-1.5 text-[10px] text-amber-400/70 mb-2">
                                    <span className="shrink-0">💡</span><span>{task.tips}</span>
                                  </div>
                                )}
                                {!done && task.actionLabel && (
                                  task.actionUrl ? (
                                    <a href={task.actionUrl} target="_blank" rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-2.5 py-1 rounded-lg hover:bg-[#2E86AB]/20 transition-colors">
                                      {task.actionLabel} →
                                    </a>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-2.5 py-1 rounded-lg">
                                      {task.actionLabel}
                                    </span>
                                  )
                                )}
                              </div>

                              <div className="text-right shrink-0">
                                <div className="text-[10px] text-white/25">{task.estimatedMinutes >= 60 ? `${Math.round(task.estimatedMinutes / 60)}h` : `${task.estimatedMinutes}m`}</div>
                                {task.canAutomate && <div className="text-[10px] text-emerald-400/60 mt-0.5">⚡ Can automate</div>}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── UTILITIES TAB ── */}
        {activeTab === "utilities" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white">${totalUtilityCost}</div>
                <div className="text-white/35 text-xs">Est. Monthly Total</div>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-white">{timeline.utilities.length}</div>
                <div className="text-white/35 text-xs">Services to Set Up</div>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-amber-400">{timeline.utilities.filter(u => u.leadDays >= 10).length}</div>
                <div className="text-white/35 text-xs">Need 10+ Day Lead</div>
              </div>
              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-red-400">{timeline.utilities.filter(u => u.required).length}</div>
                <div className="text-white/35 text-xs">Required Services</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {timeline.utilities.map(u => (
                <div key={u.type} className={`bg-white/[0.02] border rounded-2xl p-5 ${u.required ? "border-white/8" : "border-white/5"}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{u.icon}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{u.type}</span>
                          {u.required && <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded-full">Required</span>}
                        </div>
                        <div className="text-white/40 text-xs">{u.provider}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-white font-bold">${u.avgMonthlyCost}/mo</div>
                      {u.setupFee > 0 && <div className="text-white/30 text-xs">+${u.setupFee} setup</div>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`text-xs px-2.5 py-1 rounded-full border ${u.leadDays >= 14 ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : u.leadDays >= 7 ? "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
                      {u.leadDays === 0 ? "No lead time" : `Schedule ${u.leadDays}+ days out`}
                    </div>
                  </div>
                  <p className="text-white/40 text-xs leading-relaxed">💡 {u.tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PROVIDERS TAB ── */}
        {activeTab === "providers" && (
          <div className="space-y-6">
            {Array.from(new Set(timeline.providers.map(p => p.category))).map(cat => (
              <div key={cat}>
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">{cat}</div>
                <div className="grid md:grid-cols-2 gap-3">
                  {timeline.providers.filter(p => p.category === cat).map((provider, i) => (
                    <div key={i} className={`bg-white/[0.02] border rounded-xl p-4 ${provider.availableNow ? "border-white/8" : "border-white/5 opacity-60"}`}>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-medium text-sm">{provider.name}</span>
                            {!provider.availableNow && <span className="text-[10px] text-white/25">Unavailable</span>}
                          </div>
                          <div className="text-white/40 text-xs">{provider.type}</div>
                        </div>
                        <span className="text-sm text-white/50 shrink-0">{provider.priceRange}</span>
                      </div>
                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <div key={i} className={`w-2.5 h-2.5 rounded-sm ${i < Math.round(provider.rating) ? "bg-amber-400" : "bg-white/10"}`} />
                          ))}
                        </div>
                        <span className="text-xs text-white/50">{provider.rating} · {provider.reviewCount.toLocaleString()} reviews</span>
                      </div>
                      <p className="text-white/40 text-xs">{provider.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── BUDGET TAB ── */}
        {activeTab === "budget" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Moving Cost Estimates</div>
              {timeline.costSummary.map((item, i) => (
                <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white/70 text-sm">{item.label}</span>
                    <span className="text-white font-semibold text-sm">${item.low.toLocaleString()} – ${item.high.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="h-full rounded-full bg-[#2E86AB]/40" style={{ width: `${(item.high / totalBudgetHigh) * 100}%` }} />
                    <div className="h-full rounded-full bg-[#2E86AB] -mt-1.5" style={{ width: `${(item.low / totalBudgetHigh) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Budget Summary</div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Low estimate</span>
                    <span className="text-white">${totalBudgetLow.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">High estimate</span>
                    <span className="text-white">${totalBudgetHigh.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Recommended buffer (+20%)</span>
                    <span className="text-amber-400">${Math.round(totalBudgetHigh * 0.2).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-3 bg-[#2E86AB]/10 rounded-xl px-3">
                    <span className="text-white font-semibold">Total Budget (with buffer)</span>
                    <span className="text-[#2E86AB] font-bold text-lg">${Math.round(totalBudgetHigh * 1.2).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Monthly Utility Budget</div>
                {timeline.utilities.map(u => (
                  <div key={u.type} className="flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-sm">
                    <span className="text-white/50">{u.icon} {u.type}</span>
                    <span className="text-white">${u.avgMonthlyCost}/mo</span>
                  </div>
                ))}
                <div className="flex justify-between py-3 mt-2 bg-white/[0.02] rounded-lg px-3">
                  <span className="text-white/60 font-medium">Monthly Total</span>
                  <span className="text-white font-bold">${totalUtilityCost}/mo</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STATE GUIDE TAB ── */}
        {activeTab === "state" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">{property.state} — State-Specific Requirements</div>
              {timeline.stateSpecificNotes.map((note, i) => (
                <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl p-4 flex gap-3">
                  <span className="text-purple-400 shrink-0 mt-0.5 text-sm">📍</span>
                  <p className="text-white/65 text-sm leading-relaxed">{note}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {/* State-specific tasks */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Tasks with {property.state}-Specific Rules</div>
                <div className="space-y-3">
                  {timeline.tasks.filter(t => t.stateSpecific).map(task => (
                    <div key={task.id} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                      <button onClick={() => setCompletedTasks(prev => {
                        const next = new Set(prev);
                        completedTasks.has(task.id) ? next.delete(task.id) : next.add(task.id);
                        return next;
                      })}
                        className={`w-4 h-4 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${completedTasks.has(task.id) ? "border-emerald-400 bg-emerald-400" : "border-white/20"}`}>
                        {completedTasks.has(task.id) && <span className="text-black text-[8px] font-bold">✓</span>}
                      </button>
                      <div>
                        <div className={`text-sm ${completedTasks.has(task.id) ? "line-through text-white/30" : "text-white/80"}`}>{task.title}</div>
                        <div className="text-white/35 text-xs">{task.timing}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
                <span className="text-[#2E86AB] font-medium">AI Note: </span>
                State-specific rules change frequently. These guidelines are based on current regulations but always verify deadlines with official state and county websites before your move date.
              </div>

              <Link href={`/closing/${property.id}`}
                className="block w-full text-center bg-white/5 border border-white/10 hover:border-[#2E86AB]/30 text-white/60 hover:text-white font-medium py-3 rounded-xl transition-all text-sm">
                ← View Closing Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
