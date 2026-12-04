import { useState, type FormEvent } from "react";
import type { ApiResponse, LoginBody, PublicUser, SignupBody, UpdateProfileBody } from "../../shared/types";

type Message = { text: string; success: boolean };
type AccountResponse = ApiResponse & { user?: PublicUser };

async function sendJson<T>(url: string, method: string, data: unknown): Promise<{ ok: boolean; result: T }> {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return { ok: response.ok, result: (await response.json()) as T };
}

function readSavedUser(): PublicUser | null {
  const saved = localStorage.getItem("vvUser");
  if (!saved) return null;

  try {
    const user: unknown = JSON.parse(saved);
    if (
      typeof user === "object" &&
      user !== null &&
      "id" in user &&
      "name" in user &&
      "dept" in user &&
      "email" in user &&
      typeof user.id === "string" &&
      typeof user.name === "string" &&
      typeof user.dept === "string" &&
      typeof user.email === "string"
    ) {
      return {
        id: user.id,
        name: user.name,
        dept: user.dept,
        email: user.email
      };
    }
  } catch {
    localStorage.removeItem("vvUser");
  }

  return null;
}

function LoginPage() {
  const [signupMode, setSignupMode] = useState(false);
  const [message, setMessage] = useState<Message>({ text: "", success: false });
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (signup: boolean) => {
    setSignupMode(signup);
    setMessage({ text: "", success: false });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setMessage({ text: "", success: false });
    const formData = new FormData(event.currentTarget);

    try {
      if (signupMode) {
        const data: SignupBody = {
          name: String(formData.get("name")),
          dept: String(formData.get("dept")),
          email: String(formData.get("email")),
          password: String(formData.get("password"))
        };
        const { ok, result } = await sendJson<AccountResponse>("/api/signup", "POST", data);
        setMessage({ text: result.message, success: ok });
        if (ok) {
          form.reset();
          window.setTimeout(() => {
            switchMode(false);
            setMessage({ text: "Account created. Please login.", success: true });
          }, 1500);
        }
      } else {
        const data: LoginBody = {
          email: String(formData.get("email")),
          password: String(formData.get("password"))
        };
        const { ok, result } = await sendJson<AccountResponse>("/api/login", "POST", data);
        setMessage({ text: result.message, success: ok });
        if (ok && result.user) {
          localStorage.setItem("vvUser", JSON.stringify(result.user));
          window.location.assign("/dashboard");
        }
      }
    } catch {
      setMessage({ text: "Cannot reach the server. Is it running?", success: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="card">
      <h1>VV Login</h1>
      <div className="tabs" role="tablist" aria-label="Account access">
        <button type="button" className={`tab${signupMode ? "" : " active"}`} onClick={() => switchMode(false)}>
          Login
        </button>
        <button type="button" className={`tab${signupMode ? " active" : ""}`} onClick={() => switchMode(true)}>
          Sign Up
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        {signupMode ? (
          <>
            <label htmlFor="signupName">Full Name</label>
            <input id="signupName" name="name" type="text" placeholder="Your name" autoComplete="name" required />
            <label htmlFor="signupDept">Department</label>
            <input id="signupDept" name="dept" type="text" placeholder="Enter your department" required />
          </>
        ) : null}
        <label htmlFor={signupMode ? "signupEmail" : "loginEmail"}>Email</label>
        <input
          id={signupMode ? "signupEmail" : "loginEmail"}
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <label htmlFor={signupMode ? "signupPassword" : "loginPassword"}>Password</label>
        <input
          id={signupMode ? "signupPassword" : "loginPassword"}
          name="password"
          type="password"
          placeholder={signupMode ? "At least 6 characters" : "Your password"}
          autoComplete={signupMode ? "new-password" : "current-password"}
          minLength={signupMode ? 6 : undefined}
          required
        />
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Please wait..." : signupMode ? "Create Account" : "Login"}
        </button>
      </form>
      <p id="message" className={message.text ? (message.success ? "success" : "error") : ""} aria-live="polite">
        {message.text}
      </p>
    </main>
  );
}

function DashboardPage() {
  const [user, setUser] = useState<PublicUser | null>(readSavedUser);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editMessage, setEditMessage] = useState<Message>({ text: "", success: false });
  const [profileMessage, setProfileMessage] = useState<Message>({ text: "", success: false });
  const [deleteMessage, setDeleteMessage] = useState<Message>({ text: "", success: false });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!user) {
    window.location.replace("/");
    return null;
  }

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setEditMessage({ text: "", success: false });
    const formData = new FormData(event.currentTarget);
    const data: UpdateProfileBody = {
      name: String(formData.get("name")),
      dept: String(formData.get("dept")),
      email: String(formData.get("email")),
      password: String(formData.get("password"))
    };

    try {
      const { ok, result } = await sendJson<AccountResponse>(
        `/api/account/${encodeURIComponent(user.id)}`,
        "PUT",
        data
      );
      if (!ok || !result.user) {
        setEditMessage({ text: result.message, success: false });
        return;
      }
      setUser(result.user);
      localStorage.setItem("vvUser", JSON.stringify(result.user));
      setProfileMessage({ text: result.message, success: true });
      setEditOpen(false);
      setProfileOpen(true);
    } catch {
      setEditMessage({ text: "Cannot reach the server. Your profile was not updated.", success: false });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!window.confirm("Permanently delete your account and its data? This cannot be undone.")) return;

    setDeleting(true);
    setDeleteMessage({ text: "", success: false });
    const formData = new FormData(event.currentTarget);
    try {
      const { ok, result } = await sendJson<ApiResponse>(
        `/api/account/${encodeURIComponent(user.id)}`,
        "DELETE",
        { password: String(formData.get("password")) }
      );
      setDeleteMessage({ text: result.message, success: ok });
      if (ok) {
        localStorage.removeItem("vvUser");
        window.location.assign("/");
      }
    } catch {
      setDeleteMessage({ text: "Cannot reach the server. Your account was not deleted.", success: false });
    } finally {
      setDeleting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("vvUser");
    window.location.assign("/");
  };

  return (
    <main className="card dashboard-card">
      <div className="profile-menu">
        <button
          id="profileBtn"
          className="profile-btn"
          type="button"
          aria-expanded={profileOpen}
          aria-controls="profileDropdown"
          onClick={() => setProfileOpen((open) => !open)}
        >
          Profile <span aria-hidden="true">▾</span>
        </button>
        <div id="profileDropdown" className={`profile-dropdown${profileOpen ? "" : " hidden"}`}>
          <p><strong>{user.name}</strong></p>
          <p>Department: <span>{user.dept}</span></p>
          <p>Email: <span>{user.email}</span></p>
          <button
            className="btn profile-edit-btn"
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setEditMessage({ text: "", success: false });
              setEditOpen(true);
            }}
          >
            Edit profile
          </button>
          <p className={profileMessage.success ? "success" : "error"} aria-live="polite">{profileMessage.text}</p>
        </div>
      </div>
      <h1>Dashboard</h1>
      <p className="welcome">Hello, <strong>{user.name}</strong> 👋</p>
      <p>You are logged in as <span>{user.email}</span></p>
      <button id="logoutBtn" className="btn" type="button" onClick={logout}>Logout</button>

      {editOpen ? (
        <div className="modal">
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="editProfileTitle">
            <h2 id="editProfileTitle">Edit profile</h2>
            <form onSubmit={handleUpdate}>
              <label htmlFor="editName">Name</label>
              <input id="editName" name="name" type="text" defaultValue={user.name} autoComplete="name" required />
              <label htmlFor="editDept">Department</label>
              <input id="editDept" name="dept" type="text" defaultValue={user.dept} required />
              <label htmlFor="editEmail">Email</label>
              <input id="editEmail" name="email" type="email" defaultValue={user.email} autoComplete="email" required />
              <label htmlFor="editPassword">Current password</label>
              <input id="editPassword" name="password" type="password" autoComplete="current-password" required />
              <p className={editMessage.success ? "success" : "error"} aria-live="polite">{editMessage.text}</p>
              <button className="btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
              <button className="btn btn-secondary" type="button" onClick={() => setEditOpen(false)}>Cancel</button>
            </form>
          </section>
        </div>
      ) : null}

      <section className="delete-account">
        <h2>Delete account</h2>
        <p>This permanently removes your account and its data from the server.</p>
        <form onSubmit={handleDelete}>
          <label htmlFor="deletePassword">Confirm your password</label>
          <input id="deletePassword" name="password" type="password" autoComplete="current-password" required />
          <button className="btn btn-danger" type="submit" disabled={deleting}>
            {deleting ? "Deleting..." : "Delete my account"}
          </button>
        </form>
        <p className={deleteMessage.success ? "success" : "error"} aria-live="polite">{deleteMessage.text}</p>
      </section>
    </main>
  );
}

export default function App() {
  return window.location.pathname.replace(/\/+$/, "") === "/dashboard" ? <DashboardPage /> : <LoginPage />;
}
