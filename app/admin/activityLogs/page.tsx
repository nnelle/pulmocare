
import {
  getActivityLogs,
  getCurrentUser,
} from "@/lib/actions/auth.actions";

import Navbar from "@/components/navbar";
import PatientTopbar from "@/components/PatientTopbar";

import { Activity, Users } from "lucide-react";
export const dynamic = "force-dynamic";

function formatDate(date: string | Date) {
  return new Date(date).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isToday(date: string | Date) {
  const logDate = new Date(date);

  return (
    logDate.toLocaleDateString("en-PH", {
      timeZone: "Asia/Manila",
    }) ===
    new Date().toLocaleDateString("en-PH", {
      timeZone: "Asia/Manila",
    })
  );
}

export default async function ActivityLogsPage() {
  const [logs, user] = await Promise.all([
    getActivityLogs(),
    getCurrentUser(),
  ]);

  if (!logs) {
    return (
      <>
        <Navbar />
        <PatientTopbar user={user} />

        <main className="pulmocare-background min-h-screen">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm dark:border-red-900 dark:bg-dark-200">
              <Activity className="mx-auto mb-3 h-10 w-10 text-red-500" />

              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Unable to Load Activity Logs
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Something went wrong while retrieving the activity records.
                Please try again later.
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // SUMMARY CARD CALCULATIONS
  const totalLogs = logs.length;

  const todayLogs = logs.filter((log) =>
    isToday(log.createdAt)
  ).length;

  const uniqueUsers = new Set(
    logs
      .filter((log) => isToday(log.createdAt))
      .map((log) => log.actorName)
      .filter(Boolean)
  ).size;

  return (
    <>
      <Navbar />
      <PatientTopbar user={user} />

      <main className="pulmocare-background min-h-screen">
        <div className="relative mx-auto max-w-7xl overflow-hidden px-4 py-6 sm:px-6 lg:px-8">

          {/* DECORATIVE BACKGROUND */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-red-400/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-yellow-400/10 blur-3xl" />

          <div className="relative z-10">

            {/* PAGE HEADER */}
            <div className="mb-5">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                <Users className="h-4 w-4" />
                Clinic Administration
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                Activity Logs
              </h1>

             
            </div>

            {/* COMPACT HORIZONTAL SUMMARY CARDS */}
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">

              {/* TOTAL LOGS */}
              <div className="flex min-h-[52px] items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm transition hover:shadow-md dark:border-dark-500 dark:bg-dark-200">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Total Activities
                </p>

                <h2 className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">
                  {totalLogs}
                </h2>
              </div>

              {/* TODAY'S LOGS */}
              <div className="flex min-h-[52px] items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm transition hover:shadow-md dark:border-dark-500 dark:bg-dark-200">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Today&apos;s Activities
                </p>

                <h2 className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">
                  {todayLogs}
                </h2>
              </div>

              {/* UNIQUE USERS TODAY */}
              <div className="flex min-h-[52px] items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-2 shadow-sm transition hover:shadow-md dark:border-dark-500 dark:bg-dark-200 sm:col-span-2 lg:col-span-1">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  Users Today
                </p>

                <h2 className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">
                  {uniqueUsers}
                </h2>
              </div>

            </div>

            {/* ACTIVITY LOGS TABLE */}
            <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm dark:border-dark-500 dark:bg-dark-200">

              {/* TABLE HEADER */}
              <div className="flex flex-col gap-2 border-b border-gray-100 px-6 py-4 dark:border-dark-500 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                    Account Activity
                  </h2>
                </div>

                <span className="w-fit rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
                  {totalLogs} Records
                </span>
              </div>

              {/* FIXED HEADER + SCROLLABLE LIST */}
              <div className="w-full overflow-hidden">
                <div className="max-h-[calc(100vh-300px)] min-h-[300px] overflow-auto">

                  <table className="w-full min-w-[900px] table-auto text-left">

                    {/* FIXED TABLE HEADER */}
                    <thead>
                      <tr>
                        <th className="sticky top-0 z-20 bg-gradient-to-r from-red-50 to-yellow-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-600 dark:from-red-950 dark:to-yellow-950 dark:text-gray-300">
                          User
                        </th>

                        <th className="sticky top-0 z-20 bg-gradient-to-r from-red-50 to-yellow-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-600 dark:from-red-950 dark:to-yellow-950 dark:text-gray-300">
                          Role
                        </th>

                        <th className="sticky top-0 z-20 bg-gradient-to-r from-red-50 to-yellow-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-600 dark:from-red-950 dark:to-yellow-950 dark:text-gray-300">
                          Activity
                        </th>

                        <th className="sticky top-0 z-20 bg-gradient-to-r from-red-50 to-yellow-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-600 dark:from-red-950 dark:to-yellow-950 dark:text-gray-300">
                          Description
                        </th>

                        <th className="sticky top-0 z-20 bg-gradient-to-r from-red-50 to-yellow-50 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-600 dark:from-red-950 dark:to-yellow-950 dark:text-gray-300">
                          Date and Time
                        </th>
                      </tr>
                    </thead>

                    {/* SCROLLABLE TABLE BODY */}
                    <tbody className="divide-y divide-gray-100 dark:divide-dark-500">
                      {logs.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-16 text-center">
                            <Activity className="mx-auto mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" />

                            <p className="font-medium text-gray-500 dark:text-gray-400">
                              No activity records found.
                            </p>

                            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
                              User activities will appear here when available.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        logs.map((log) => (
                          <tr
                            key={log.id}
                            className="transition-colors hover:bg-red-50/50 dark:hover:bg-dark-300"
                          >
                            {/* USER */}
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                {log.actorName || "Unknown User"}
                              </span>
                            </td>

                            {/* ROLE */}
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-600 dark:bg-blue-950/40 dark:text-blue-300">
                                {log.actorRole || "Unknown"}
                              </span>
                            </td>

                            {/* ACTIVITY */}
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold capitalize text-red-600 dark:bg-red-950/40 dark:text-red-300">
                                {log.action.replaceAll("_", " ")}
                              </span>
                            </td>

                            {/* DESCRIPTION */}
                            <td className="max-w-md px-6 py-4">
                              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                                {log.description || "No description provided"}
                              </p>
                            </td>

                            {/* DATE */}
                            <td className="whitespace-nowrap px-6 py-4">
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {formatDate(log.createdAt)}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* TABLE FOOTER */}
              <div className="flex items-center justify-between border-t border-gray-100 px-6 py-3 dark:border-dark-500">
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Showing {totalLogs} recent records
                </p>

                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                  PulmoCare Activity Monitoring
                </span>
              </div>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
