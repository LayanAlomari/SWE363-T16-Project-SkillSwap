import { createContext, useContext, useEffect, useState } from "react";
import api, { getToken, setToken } from "../api/client";

// Shared app data and the actions that change it.
// All data comes from the back-end server; only the login token is kept in the browser.
const AppContext = createContext(null);

// Finishing a session: the provider marks it done, then the seeker confirms it.
// If the seeker doesn't answer within CONFIRM_HOURS, the server completes it automatically.
export const AWAITING = "Awaiting confirmation";
export const CONFIRM_HOURS = 48;
export const confirmDeadline = (r) => new Date(new Date(r.markedDoneAt).getTime() + CONFIRM_HOURS * 3600 * 1000);

const ok = (message, extra = {}) => ({ ok: true, message, ...extra });
const fail = (error) => ({ ok: false, error });

// ---------- Turning server data into the shapes the pages use ----------
// The server sends _id and linked documents ({ _id, name }); the pages use id and plain ids.
const idOf = (v) => (v && typeof v === "object" ? String(v._id ?? v.id) : v ? String(v) : null);
const day = (d) => (d ? new Date(d).toLocaleDateString("en-CA") : ""); // "2026-11-20"
const monthYear = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""); // "Nov 2026"
const sessionText = (d) => {
  const t = new Date(d);
  return `${t.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · ${t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
};

const toUser = (u) => ({ ...u, id: idOf(u), ...(u.joined ? { joined: monthYear(u.joined) } : {}) });
const toService = (s) => ({
  id: idOf(s),
  title: s.title,
  category: s.category,
  providerId: idOf(s.providerId),
  durationHours: s.durationHours,
  credits: s.credits,
  description: s.description,
  status: s.status,
  rating: s.rating ?? 0,
  reviewsCount: s.reviewsCount ?? 0,
});
const toRequest = (r) => ({
  id: idOf(r),
  serviceId: idOf(r.serviceId),
  seekerId: idOf(r.seekerId),
  providerId: idOf(r.providerId),
  credits: r.credits,
  status: r.status,
  date: day(r.createdAt),
  sessionAt: r.sessionAt,
  sessionTime: sessionText(r.sessionAt),
  sessionType: r.sessionType,
  meetingLink: r.meetingLink,
  location: r.location,
  message: r.message,
  markedDoneAt: r.markedDoneAt,
  notYet: r.notYet,
  rated: r.rated,
});
const toTransaction = (t) => ({
  id: idOf(t),
  userId: idOf(t.userId),
  type: t.type,
  amount: t.amount,
  requestId: idOf(t.requestId),
  description: t.description,
  date: day(t.createdAt),
});
const toReview = (r) => ({
  id: idOf(r),
  requestId: idOf(r.requestId),
  serviceId: idOf(r.serviceId),
  reviewerId: idOf(r.reviewerId),
  providerId: idOf(r.providerId),
  stars: r.stars,
  comment: r.comment,
  date: day(r.createdAt),
});
const toNotification = (n) => ({
  id: idOf(n),
  userId: idOf(n.userId),
  title: n.title,
  description: n.description,
  link: n.link,
  read: n.read,
  date: day(n.createdAt),
});
const toMessage = (m) => ({
  id: idOf(m),
  fromId: idOf(m.fromId),
  toId: idOf(m.toId),
  text: m.text,
  read: m.read,
  sentAt: new Date(m.sentAt ?? m.createdAt).toISOString(),
});

// Runs an API call: { ok, message } when it works, { ok: false, error } when it doesn't.
// `after` reloads the data the call changed.
async function attempt(call, after) {
  try {
    const res = await call();
    if (after) await after(res);
    return ok(res.message, { data: res.data });
  } catch (err) {
    return fail(err.message);
  }
}

export function AppProvider({ children }) {
  // ---------- Data ----------
  const [currentUser, setCurrentUser] = useState(null);
  // false while we check a saved login token, so protected pages wait instead of sending to Login
  const [authReady, setAuthReady] = useState(() => !getToken());
  const [people, setPeople] = useState({}); // members we know about, by id
  const [serviceMap, setServiceMap] = useState({}); // services we know about, by id
  const [requests, setRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [settings, setSettingsState] = useState({ welcomeCredits: 2, creditsPerHour: 1 });
  const [notifications, setNotifications] = useState([]);
  const [conversations, setConversations] = useState([]); // list from the server (last message only)
  const [chats, setChats] = useState({}); // full messages of the chats that were opened, by member id
  const [adminUsers, setAdminUsers] = useState([]); // admin only: all members

  const services = Object.values(serviceMap).filter((s) => s.status !== "Deleted");
  const users = currentUser?.role === "admin" ? adminUsers : Object.values(people);
  // The admin's full member list comes first, because other data only carries the member's name
  const getUser = (id) => {
    if (id === currentUser?.id) return currentUser;
    const full = adminUsers.find((u) => u.id === id);
    return full ? { ...people[id], ...full } : people[id];
  };
  const getService = (id) => serviceMap[id];
  const getRequest = (id) => requests.find((r) => r.id === id);

  // ---------- Remembering what the server sent ----------
  // Keeps the names of members that came inside other data (provider, student, reviewer…)
  function rememberPeople(list) {
    setPeople((prev) => {
      const next = { ...prev };
      list.forEach((u) => {
        if (u && typeof u === "object" && u.name) next[idOf(u)] = { ...next[idOf(u)], ...toUser(u) };
      });
      return next;
    });
  }
  // Adds services; a full service replaces a partial one (e.g. only the title from a request)
  function rememberServices(list) {
    setServiceMap((prev) => {
      const next = { ...prev };
      list.forEach((s) => {
        next[s.id] = { ...next[s.id], ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== undefined)) };
      });
      return next;
    });
  }

  // ---------- Loading ----------
  // Data everyone can see: services, categories, credit settings, and the services' reviews
  async function loadPublic() {
    const [s, c, st] = await Promise.all([api.get("/services"), api.get("/categories"), api.get("/admin/settings")]);
    rememberPeople(s.data.map((x) => x.providerId));
    rememberServices(s.data.map(toService));
    setCategories(c.data.categories.map((cat) => ({ id: idOf(cat), name: cat.name, serviceCount: cat.serviceCount })));
    setSettingsState(st.data.settings);

    const lists = await Promise.all(
      s.data.map((x) => api.get(`/reviews?serviceId=${idOf(x)}`).then((r) => r.data).catch(() => []))
    );
    const all = lists.flat();
    rememberPeople(all.map((r) => r.reviewerId));
    setReviews(all.map(toReview));
  }

  // The logged-in member's own data
  async function loadMine(user) {
    const calls = {
      mine: api.get("/services/mine"),
      sent: api.get("/requests?view=sent"),
      received: api.get("/requests?view=received"),
      wallet: api.get("/transactions"),
      notifications: api.get("/notifications"),
      conversations: api.get("/messages/conversations"),
    };
    if (user.role === "admin") {
      calls.adminUsers = api.get("/admin/users");
      calls.adminRequests = api.get("/admin/requests");
    }
    const keys = Object.keys(calls);
    const results = await Promise.allSettled(Object.values(calls));
    const got = Object.fromEntries(keys.map((k, i) => [k, results[i].status === "fulfilled" ? results[i].value.data : null]));

    if (got.mine) rememberServices(got.mine.map(toService));

        const rawRequests = [...(got.sent || []), ...(got.received || []), ...(got.adminRequests?.requests || [])];
    rememberPeople(rawRequests.flatMap((r) => [r.seekerId, r.providerId]));
    rememberServices(
      rawRequests
        .filter((r) => r.serviceId && typeof r.serviceId === "object")
        .map((r) => ({ id: idOf(r.serviceId), title: r.serviceId.title, category: r.serviceId.category, durationHours: r.serviceId.durationHours }))
    );
    const byId = new Map(rawRequests.map((r) => [idOf(r), toRequest(r)]));
    setRequests([...byId.values()]);

    if (got.wallet) {
      setTransactions(got.wallet.transactions.map(toTransaction));
      setCurrentUser((u) => (u ? { ...u, credits: got.wallet.balance } : u));
    }
    if (got.notifications) setNotifications(got.notifications.notifications.map(toNotification));
    if (got.conversations) {
      rememberPeople(got.conversations.conversations.map((c) => c.user));
      setConversations(got.conversations.conversations);
    }
    if (got.adminUsers) setAdminUsers(got.adminUsers.users.map(toUser));
  }

  // Reloads everything, e.g. after an action changed something
  async function refresh(user = currentUser) {
    await loadPublic().catch(() => {});
    if (user) await loadMine(user);
  }

  // On start: load the public data, and log back in if a token was saved
  useEffect(() => {
    loadPublic().catch(() => {});
    if (!getToken()) return;
    api
      .get("/auth/me")
      .then(async (res) => {
        const user = toUser(res.data.user);
        setCurrentUser(user);
        await loadMine(user);
      })
      .catch(() => setToken(null))
      .finally(() => setAuthReady(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetches one member's public profile (e.g. /users/:id or a new chat)
  async function loadUser(id) {
    try {
      const res = await api.get(`/users/${id}`);
      rememberPeople([res.data.user]);
      return res.data.user;
    } catch {
      return null;
    }
  }

  // ---------- Account ----------
  async function registerUser({ name, email, password }) {
    return attempt(() => api.post("/auth/register", { name, email, password, confirmPassword: password }));
  }
  async function login(email, password) {
    try {
      const res = await api.post("/auth/login", { email, password });
      setToken(res.data.token);
      const user = toUser(res.data.user);
      setCurrentUser(user);
      loadMine(user);
      return ok(res.message, { user });
    } catch (err) {
      return fail(err.message);
    }
  }
  function logout() {
    setToken(null);
    setCurrentUser(null);
    setRequests([]);
    setTransactions([]);
    setNotifications([]);
    setConversations([]);
    setChats({});
    setAdminUsers([]);
  }
  async function forgotPassword(email) {
    return attempt(() => api.post("/auth/forgot-password", { email }));
  }
  async function resetPassword(token, password) {
    return attempt(() => api.post("/auth/reset-password", { token, password, confirmPassword: password }));
  }
  async function updateProfile(patch) {
    return attempt(
      () => api.put("/users/me", patch),
      (res) => setCurrentUser((u) => ({ ...u, ...toUser(res.data.user) }))
    );
  }

  // ---------- My Services ----------
  // data = { title, category, durationHours, description }. The server sets the price.
  async function addService(data) {
    return attempt(() => api.post("/services", data), () => refresh());
  }
  async function editService(id, data) {
    return attempt(() => api.put(`/services/${id}`, data), () => refresh());
  }
  async function deleteService(id) {
    return attempt(
      () => api.delete(`/services/${id}`),
      () => {
        setServiceMap((prev) => ({ ...prev, [id]: { ...prev[id], status: "Deleted" } }));
        return refresh();
      }
    );
  }

  // ---------- Requests (credit rule: held on accept, moved on complete, returned on cancel) ----------
  // sessionAt = "2026-11-20T18:00"; details = { sessionType, meetingLink, location }
  async function sendRequest(serviceId, sessionAt, message = "", details = {}) {
    if (!currentUser) return fail("Please log in or create an account to request this service.");
    return attempt(
      () => api.post("/requests", { serviceId, sessionAt, message, ...details }),
      () => loadMine(currentUser)
    );
  }
  const requestAction = (step) => (id) => attempt(() => api.patch(`/requests/${id}/${step}`), () => loadMine(currentUser));
  const acceptRequest = requestAction("accept");
  const rejectRequest = requestAction("reject");
  const cancelRequest = requestAction("cancel");
  const markDone = requestAction("done");
  const confirmDone = requestAction("confirm");
  const reportNotDone = requestAction("not-done");

  // ---------- Reviews ----------
  async function addReview(requestId, stars, comment = "") {
    return attempt(() => api.post("/reviews", { requestId, stars, comment }), () => refresh());
  }

  // ---------- Admin actions ----------
  async function setUserStatus(id, status) {
    return attempt(() => api.patch(`/admin/users/${id}/status`, { status }), () => refresh());
  }
  async function adjustBalance(userId, amount, reason) {
    return attempt(() => api.patch(`/admin/users/${userId}/balance`, { amount, reason }), () => refresh());
  }
  async function addCategory(name) {
    return attempt(() => api.post("/categories", { name }), () => refresh());
  }
  async function renameCategory(id, name) {
    return attempt(() => api.put(`/categories/${id}`, { name }), () => refresh());
  }
  async function deleteCategory(id) {
    return attempt(() => api.delete(`/categories/${id}`), () => refresh());
  }
  async function setSettings(values) {
    return attempt(() => api.put("/admin/settings", values), (res) => setSettingsState(res.data.settings));
  }

  // ---------- Notifications ----------
  const myNotifications = [...notifications].sort((a, b) => b.date.localeCompare(a.date)); // newest first
  const unreadCount = notifications.filter((n) => !n.read).length;
  async function markNotificationRead(id) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await api.patch(`/notifications/${id}/read`).catch(() => {});
  }
  async function markAllNotificationsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await api.patch("/notifications/read-all").catch(() => {});
  }
  async function deleteNotification(id) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await api.delete(`/notifications/${id}`).catch(() => {});
  }

  // ---------- Messages (chat between two members) ----------
  // My conversations, newest first: [{ otherId, user, messages (oldest first), last, unread }]
  const myConversations = conversations.map((c) => {
    const otherId = idOf(c.otherId);
    const last = toMessage(c.last);
    const messages = chats[otherId] || [last];
    return {
      otherId,
      user: getUser(otherId) || (c.user && toUser(c.user)),
      messages,
      last: messages[messages.length - 1],
      unread: c.unread,
      canMessage: c.canMessage,
    };
  });
  const unreadMessages = myConversations.reduce((sum, c) => sum + c.unread, 0);

  // Loads the full chat with one member
  async function loadChat(otherId) {
    try {
      const res = await api.get(`/messages/${otherId}`);
      rememberPeople([res.data.user]);
      setChats((prev) => ({ ...prev, [otherId]: res.data.messages.map(toMessage) }));
    } catch {
      // keep what we have
    }
  }
  async function sendMessage(toId, text) {
    return attempt(
      () => api.post("/messages", { toId, text: text.trim() }),
      async () => {
        await loadChat(toId);
        const res = await api.get("/messages/conversations");
        setConversations(res.data.conversations);
      }
    );
  }
  // Opening a conversation loads it and marks the messages I received in it as read
  async function markConversationRead(otherId) {
    await loadChat(otherId);
    const conversation = conversations.find((c) => idOf(c.otherId) === otherId);
    if (!conversation?.unread) return;
    setConversations((prev) => prev.map((c) => (idOf(c.otherId) === otherId ? { ...c, unread: 0 } : c)));
    await api.patch(`/messages/${otherId}/read`).catch(() => {});
  }

  const value = {
    authReady, refresh, loadUser,
    users, currentUser, services, requests, transactions, reviews, categories,
    getUser, getService, getRequest,
    registerUser, login, logout, forgotPassword, resetPassword, updateProfile,
    addService, editService, deleteService,
    sendRequest, acceptRequest, rejectRequest, cancelRequest, markDone, confirmDone, reportNotDone,
    addReview,
    setUserStatus, adjustBalance, addCategory, renameCategory, deleteCategory,
    myNotifications, unreadCount, markNotificationRead, markAllNotificationsRead, deleteNotification,
    myConversations, unreadMessages, sendMessage, markConversationRead,
    settings, setSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);