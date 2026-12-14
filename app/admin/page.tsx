import { redirect } from "next/navigation";
import { getCurrentUser, getUserDisplayName, isAdminUser } from "@/lib/auth";
import { logoutAction, toggleContactHandledAction } from "@/app/admin/actions";
import { prisma } from "@/lib/prisma";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  if (!isAdminUser(user)) {
    redirect("/");
  }

  const recentUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      accountType: true,
    },
  });

  const contactRequests = await prisma.contactRequest.findMany({
    orderBy: { createdAt: "desc" },
    take: 25,
  });
  const openCount = contactRequests.filter((request) => !request.handled).length;
  const dateFormatter = new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Amsterdam",
  });

  return (
    <main className="mx-auto min-h-screen w-full max-w-4xl px-6 py-24">
      <section className="rounded-2xl border border-white/20 bg-slate-900/60 p-6 shadow-2xl backdrop-blur">
        <h1 className="text-2xl font-semibold text-white">Admin Dashboard</h1>
        <p className="mt-3 text-slate-200">Logged in as {getUserDisplayName(user)}</p>

        <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-medium text-white">Contact requests</h2>
            <span className="text-xs text-slate-300">
              {openCount} open · last {contactRequests.length}
            </span>
          </div>
          {contactRequests.length === 0 ? (
            <p className="mt-2 text-sm text-slate-300">No contact requests yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {contactRequests.map((request) => (
                <li
                  key={request.id}
                  className={`rounded-lg border px-4 py-3 ${
                    request.handled ? "border-white/5 bg-white/[0.02] opacity-60" : "border-white/15 bg-white/5"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-white">
                        {request.firstName} {request.lastName}
                        <span className="ml-2 rounded-full bg-cyan-400/15 px-2 py-0.5 text-xs font-normal text-cyan-100">
                          {request.enquiryType}
                        </span>
                        {!request.emailSent ? (
                          <span className="ml-2 rounded-full bg-amber-400/20 px-2 py-0.5 text-xs font-normal text-amber-100">
                            email not delivered
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        <a href={`mailto:${request.email}`} className="underline-offset-2 hover:underline">
                          {request.email}
                        </a>
                        {request.phone ? (
                          <>
                            {" · "}
                            <a href={`tel:${request.phone.replace(/[^+0-9]/g, "")}`} className="underline-offset-2 hover:underline">
                              {request.phone}
                            </a>
                          </>
                        ) : null}
                        {" · "}
                        {dateFormatter.format(request.createdAt)}
                      </p>
                    </div>
                    <form action={toggleContactHandledAction}>
                      <input type="hidden" name="id" value={request.id} />
                      <button
                        type="submit"
                        className="rounded-md border border-white/20 px-2.5 py-1 text-xs text-white/80 transition hover:bg-white/10"
                      >
                        {request.handled ? "Mark as open" : "Mark as handled"}
                      </button>
                    </form>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-100">{request.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4">
          <h2 className="text-lg font-medium text-white">Recent Users</h2>
          {recentUsers.length === 0 ? (
            <p className="mt-2 text-sm text-slate-300">No users yet. New registrations will appear here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {recentUsers.map((recentUser) => (
                <li key={recentUser.id} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                  <p className="text-sm font-medium text-white">
                    {recentUser.firstName} {recentUser.lastName}
                  </p>
                  <p className="text-xs text-slate-300">
                    {recentUser.email} - {recentUser.accountType.toLowerCase()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form action={logoutAction} className="mt-8">
          <button
            type="submit"
            className="rounded-lg border border-rose-300/50 bg-rose-500/20 px-4 py-2 font-medium text-rose-100 transition hover:bg-rose-500/30"
          >
            Sign out
          </button>
        </form>
      </section>
    </main>
  );
}
