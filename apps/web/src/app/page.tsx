export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grain absolute inset-0" />
      <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-16 px-6 py-12 md:px-12">
        <header className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[var(--accent)]" />
            <div className="text-lg font-semibold tracking-tight text-[var(--ink)]">
              Smart Timetable
            </div>
          </div>
          <div className="flex gap-3">
            <a
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-[var(--ink)] transition hover:border-black/40"
              href="/login"
            >
              Log in
            </a>
            <a
              className="rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-black"
              href="/signup"
            >
              Start free
            </a>
          </div>
        </header>

        <section className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div className="flex flex-col gap-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[var(--accent)]">
              Automated Scheduling
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-[var(--ink)] md:text-6xl">
              Timetables that plan themselves, built for real school constraints.
            </h1>
            <p className="max-w-xl text-lg text-black/70">
              Build room, teacher, and class allocations in minutes. Reduce clashes, publish
              instantly, and keep everyone aligned in a single platform.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                className="rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-100"
                href="/signup"
              >
                Create your school
              </a>
              <a
                className="rounded-2xl border border-black/10 px-6 py-3 text-sm font-semibold text-[var(--ink)]"
                href="/dashboard"
              >
                View demo dashboard
              </a>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-xl">
            <div className="absolute -right-16 -top-10 h-40 w-40 rounded-full bg-[var(--accent-2)]/20 blur-2xl" />
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl bg-[var(--clay)]/60 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-black/60">
                  Week overview
                </div>
                <div className="mt-2 grid grid-cols-3 gap-3 text-sm">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div
                      key={day}
                      className="rounded-xl border border-black/5 bg-white px-3 py-4 text-center text-black/70"
                    >
                      {day}
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-black/10 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-black/60">
                  Optimizer status
                </div>
                <div className="mt-3 flex items-center justify-between text-sm font-semibold text-[var(--ink)]">
                  <span>Conflicts resolved</span>
                  <span className="rounded-full bg-[var(--accent-2)]/20 px-3 py-1 text-xs text-[var(--accent-2)]">
                    98%
                  </span>
                </div>
                <div className="mt-3 h-2 w-full rounded-full bg-black/5">
                  <div className="h-2 w-[88%] rounded-full bg-[var(--accent-2)]" />
                </div>
              </div>
              <div className="rounded-2xl border border-black/10 bg-[var(--ink)] p-4 text-white">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
                  Next up
                </div>
                <div className="mt-2 text-lg font-semibold">CS101 · Lab A · 10:00</div>
                <p className="text-sm text-white/70">Automated notification queued</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Zero clashes", body: "Auto-checks rooms, teachers, and cohorts before publishing." },
            { title: "Instant edits", body: "Update sessions and notify everyone in one click." },
            { title: "Analytics ready", body: "Track utilization and attendance across terms." },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-sm"
            >
              <div className="text-lg font-semibold text-[var(--ink)]">{card.title}</div>
              <p className="mt-2 text-sm text-black/60">{card.body}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
