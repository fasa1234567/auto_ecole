
    
     (async function () {
  const SUPABASE_URL = "https://pbzjncigwdbdkmhxkhnc.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_w7RuiIx11c1mBi4L2-87Ew_RRpDyYib";
  const TABLE_NAME = "school_users";
  const ACCOUNT_KEY = "auto_ecole_account_v1";

  const isLoggedIn = localStorage.getItem("auto_ecole_logged_in") === "true";
  const rawAccount = localStorage.getItem(ACCOUNT_KEY);

  if (!isLoggedIn || !rawAccount) {
    localStorage.removeItem("auto_ecole_logged_in");
    window.location.replace("welcome.html");
    return;
  }

  let account = null;
  try {
    account = JSON.parse(rawAccount);
  } catch (_) {
    localStorage.removeItem("auto_ecole_logged_in");
    localStorage.removeItem(ACCOUNT_KEY);
    window.location.replace("login.html");
    return;
  }

  if (!window.supabase || !account || !account.password) {
    localStorage.removeItem("auto_ecole_logged_in");
    window.location.replace("login.html");
    return;
  }

  const db =
    window.__supabaseClient ||
    window.db ||
    (window.__supabaseClient = window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY));

  const cleanValue = (val) =>
    String(val || "")
      .replace(/[,()]/g, " ")
      .trim();

  const filters = [];
  const cleanUsername = cleanValue(account.username);
  const cleanContact = cleanValue(account.contact);

  if (cleanUsername) filters.push(`username.eq.${cleanUsername}`);
  if (cleanContact) filters.push(`contact.eq.${cleanContact}`);

  if (filters.length === 0) {
    localStorage.removeItem("auto_ecole_logged_in");
    window.location.replace("login.html");
    return;
  }

  const { data, error } = await db
    .from(TABLE_NAME)
    .select("id, username, contact, password")
    .or(filters.join(","))
    .eq("password", account.password)
    .limit(1);

  const verifiedUser = Array.isArray(data) ? data[0] : null;
  if (error || !verifiedUser || verifiedUser.id === undefined || verifiedUser.id === null) {
    localStorage.removeItem("auto_ecole_logged_in");
    window.location.replace("login.html");
    return;
  }

  const mergedAccount = { ...account, ...verifiedUser };
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(mergedAccount));
  window.currentUser = mergedAccount;
})();
