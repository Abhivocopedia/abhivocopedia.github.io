import { useEffect, useMemo, useState } from "react";

type ContributionDay = {
  date: string;
  count: number;
  level: number;
};

type ContributionsResponse = {
  contributions?: ContributionDay[];
};

type ActivityState = {
  days: ContributionDay[];
  loading: boolean;
  error: boolean;
};

const CONTRIBUTIONS_URL =
  "https://github-contributions-api.jogruber.de/v4/Abhivocopedia?y=last";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

function buildWeeks(days: ContributionDay[]) {
  if (!days.length) return [];

  const byDate = new Map(days.map((day) => [day.date, day]));
  const first = parseLocalDate(days[0].date);
  const last = parseLocalDate(days[days.length - 1].date);

  const start = new Date(first);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

  const end = new Date(last);
  end.setDate(end.getDate() + (6 - ((end.getDay() + 6) % 7)));

  const weeks: Array<Array<ContributionDay | null>> = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const week: Array<ContributionDay | null> = [];

    for (let weekday = 0; weekday < 7; weekday += 1) {
      const day = new Date(cursor);
      day.setDate(cursor.getDate() + weekday);
      week.push(byDate.get(dateKey(day)) ?? null);
    }

    weeks.push(week);
    cursor.setDate(cursor.getDate() + 7);
  }

  return weeks;
}

function getActivityStats(days: ContributionDay[]) {
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const activeDays = days.filter((day) => day.count > 0).length;

  let longestStreak = 0;
  let streak = 0;

  for (const day of days) {
    if (day.count > 0) {
      streak += 1;
      longestStreak = Math.max(longestStreak, streak);
    } else {
      streak = 0;
    }
  }

  const today = dateKey(new Date());
  let index = days.length - 1;

  while (index >= 0 && days[index].date > today) index -= 1;

  if (index >= 0 && days[index].date === today && days[index].count === 0) {
    index -= 1;
  }

  let currentStreak = 0;
  while (index >= 0 && days[index].count > 0) {
    currentStreak += 1;
    index -= 1;
  }

  return { total, activeDays, currentStreak, longestStreak };
}

export function GithubActivity() {
  const [activity, setActivity] = useState<ActivityState>({
    days: [],
    loading: true,
    error: false
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadContributions() {
      try {
        const response = await fetch(CONTRIBUTIONS_URL, {
          headers: { Accept: "application/json" },
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`GitHub contribution service returned ${response.status}`);
        }

        const payload = (await response.json()) as ContributionsResponse;
        if (!Array.isArray(payload.contributions) || payload.contributions.length === 0) {
          throw new Error("Contribution data was empty");
        }

        const today = dateKey(new Date());
        const days = payload.contributions
          .filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && day.date <= today)
          .map((day) => ({
            date: day.date,
            count: Math.max(0, Number(day.count) || 0),
            level: Math.max(0, Math.min(4, Number(day.level) || 0))
          }))
          .sort((a, b) => a.date.localeCompare(b.date));

        if (!days.length) throw new Error("No contribution days were returned");
        setActivity({ days, loading: false, error: false });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn("GitHub activity could not be loaded:", error);
        setActivity({ days: [], loading: false, error: true });
      }
    }

    void loadContributions();
    return () => controller.abort();
  }, []);

  const weeks = useMemo(() => buildWeeks(activity.days), [activity.days]);
  const stats = useMemo(() => getActivityStats(activity.days), [activity.days]);
  const monthLabels = useMemo(
    () =>
      weeks.map((week) => {
        const monthStart = week.find((day) => day?.date.endsWith("-01"));
        return monthStart
          ? parseLocalDate(monthStart.date).toLocaleDateString("en-US", { month: "short" })
          : "";
      }),
    [weeks]
  );

  return (
    <section className="github-activity-section" id="github-activity" aria-labelledby="github-activity-title">
      <div className="github-activity-inner">
        <div className="github-activity-heading">
          <div>
            <p className="eyebrow">OPEN-SOURCE ACTIVITY · LIVE FROM GITHUB</p>
            <h2 id="github-activity-title">The work leaves a trail<span>.</span></h2>
            <p>
              A rolling-year view of the contributions shown on my GitHub profile.
              The latest available data is fetched when this page loads.
            </p>
          </div>
          <a
            className="github-profile-link"
            href="https://github.com/Abhivocopedia"
            target="_blank"
            rel="noopener noreferrer"
          >
            VIEW GITHUB PROFILE <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="github-activity-panel" aria-busy={activity.loading}>
          <div className="github-activity-topline">
            <strong>
              {activity.loading
                ? "Loading contribution activity…"
                : activity.error
                  ? "Contribution activity is unavailable"
                  : `${stats.total.toLocaleString()} contributions in the last year`}
            </strong>
            <span>ROLLING 12 MONTHS · DAILY ACTIVITY</span>
          </div>

          {activity.loading && (
            <p className="github-activity-state">Fetching the latest public contribution calendar…</p>
          )}

          {activity.error && (
            <p className="github-activity-state">
              The contribution source did not respond. The live profile is still available at{" "}
              <a href="https://github.com/Abhivocopedia" target="_blank" rel="noopener noreferrer">
                github.com/Abhivocopedia
              </a>.
            </p>
          )}

          {!activity.loading && !activity.error && (
            <>
              <div className="github-calendar-layout">
                <div className="github-weekdays" aria-hidden="true">
                  <span />
                  <span>Mon</span>
                  <span />
                  <span>Wed</span>
                  <span />
                  <span>Fri</span>
                  <span />
                </div>
                <div className="github-calendar-scroll">
                  <div className="github-months" aria-hidden="true">
                    {monthLabels.map((label, index) => <span key={index}>{label}</span>)}
                  </div>
                  <div
                    className="github-calendar-grid"
                    role="img"
                    aria-label="GitHub contribution calendar for the last twelve months"
                  >
                    {weeks.map((week, weekIndex) => (
                      <div className="github-week" key={weekIndex}>
                        {week.map((day, dayIndex) =>
                          day ? (
                            <span
                              className="github-day"
                              data-level={day.level}
                              key={day.date}
                              title={`${day.count} contributions on ${day.date}`}
                            />
                          ) : (
                            <span className="github-day-empty" key={`empty-${weekIndex}-${dayIndex}`} />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="github-calendar-legend" aria-hidden="true">
                <span>Less</span>
                {[0, 1, 2, 3, 4].map((level) => (
                  <span className="github-day" data-level={level} key={level} />
                ))}
                <span>More</span>
              </div>

              <div className="github-activity-stats">
                <div className="github-stat">
                  <span>CONTRIBUTIONS</span>
                  <strong>{stats.total.toLocaleString()}</strong>
                  <small>Rolling 12 months</small>
                </div>
                <div className="github-stat">
                  <span>ACTIVE DAYS</span>
                  <strong>{stats.activeDays.toLocaleString()}</strong>
                  <small>Days with activity</small>
                </div>
                <div className="github-stat">
                  <span>CURRENT STREAK</span>
                  <strong>{stats.currentStreak.toLocaleString()}</strong>
                  <small>Consecutive days</small>
                </div>
                <div className="github-stat">
                  <span>LONGEST STREAK</span>
                  <strong>{stats.longestStreak.toLocaleString()}</strong>
                  <small>Consecutive days</small>
                </div>
              </div>
            </>
          )}

          <p className="github-activity-note">
            GitHub contributions include commits, pull requests, issues and code reviews.
            Totals reflect the contribution calendar visible on the linked profile. The public data feed may be cached for up to an hour.
          </p>
        </div>
      </div>
    </section>
  );
}
