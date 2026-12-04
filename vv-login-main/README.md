# VV Login — Login & Signup with MongoDB Atlas

A simple example project for students. You will build a web page where a user can:

1. **Sign up** (create an account) — the details are saved in **MongoDB Atlas** (a free cloud database)
2. **Log in** with their email and password
3. See a **dashboard** page and **log out**

**What you'll use:** **React**, **Vite**, **TypeScript**, **Bun**, **Express**, **MongoDB Atlas**, **Mongoose**

> 🟦 **What is TypeScript?** TypeScript is JavaScript with **types**. You write what kind of value something is (`name: string`, `age: number`), and your editor warns you about mistakes *before* you run the code, such as a typo in a field name or a missing value.

> 🥟 **What is Bun?** Bun is a fast JavaScript runtime (like Node.js) that also installs packages (like npm). It **runs TypeScript files directly**, with no extra compile step. It also has handy features built in, such as reading `.env` files and hashing passwords, so we need fewer packages.

---

## 📁 Project structure

```
vv-login/
├── backend/            ← Bun + Express API (runs on port 3000)
│   ├── server.ts       ← Connects to MongoDB and starts the API
│   ├── models/
│   │   └── User.ts     ← What a "User" looks like in the database
│   └── routes/
│       └── auth.ts     ← Signup, login, update and delete API routes
├── frontend/           ← Independent React + Vite application
│   ├── index.html
│   ├── vite.config.ts  ← Proxies /api requests to the backend in development
│   └── src/
│       ├── App.tsx     ← Login, signup and dashboard UI
│       └── style.css
├── shared/
│   └── types.ts        ← API types shared by the frontend and backend
├── .env.example       ← Template for your secret settings
├── .gitignore         ← Keeps node_modules and .env out of Git
├── bun.lock           ← Exact package versions (created by bun install)
├── tsconfig.json      ← TypeScript settings
└── package.json       ← Project info and dependencies
```

---

## 🖥️ Local server setup (run it on your PC)

The backend API runs at `http://localhost:3000`, while the React frontend runs at `http://localhost:5173`. The Vite development server forwards `/api` requests to the backend. The data is stored online in MongoDB Atlas.

```
  Your PC                                            Internet
 ┌──────────────────────────────────────────┐      ┌──────────────────┐
 │  Browser  ──▶  http://localhost:5173      │      │                  │
 │  Vite frontend ──▶ backend API :3000      │      │  MongoDB Atlas   │
 │  Terminal: bun start (backend API) ───────┼─────▶│  (your database) │
 └──────────────────────────────────────────┘      └──────────────────┘
```

### Setup checklist

Follow the steps below in order. Tick them off as you go:

| ✔ | Step | What you do | Time |
|---|------|-------------|------|
| ☐ | [Step 1](#-step-1--install-the-tools) | Install **Bun** and **VS Code** | 5 min |
| ☐ | [Step 2](#️-step-2--create-a-free-mongodb-atlas-database) | Create a free **MongoDB Atlas** database and user | 10 min |
| ☐ | [Step 3](#-step-3--get-the-project-onto-your-pc) | Get the **vv-login** folder onto your PC | 2 min |
| ☐ | [Step 4](#-step-4--install-the-projects-packages) | Run `bun install` | 1 min |
| ☐ | [Step 5](#-step-5--add-your-connection-string-env-file) | Create the **`.env`** file with your connection string | 3 min |
| ☐ | [Step 6](#️-step-6--start-the-server) | Start both servers and open **http://localhost:5173** | 1 min |
| ☐ | [Step 7](#-step-7--try-it-out) | Sign up, log in and check your data in Atlas | 3 min |

> ⏱️ **First time:** about 25 minutes. For development, run the backend and frontend commands in two terminals (Step 6).

---

## ✅ Step 1 — Install the tools

| Tool | Why | Get it |
|------|-----|--------|
| **Bun** | Runs JavaScript and installs packages | https://bun.sh |
| **VS Code** | Code editor | https://code.visualstudio.com |

Install Bun from a terminal:

**macOS / Linux:**

```bash
curl -fsSL https://bun.sh/install | bash
```

**Windows (PowerShell):**

```bash
powershell -c "irm bun.sh/install.ps1 | iex"
```

Close and reopen the terminal, then check it works:

```bash
bun --version
```

It should print a version number (for example `1.2.0` or newer).

---

## ☁️ Step 2 — Create a free MongoDB Atlas database

1. Go to **https://www.mongodb.com/cloud/atlas/register** and create a free account.
2. Click **Create** → choose the **Free (M0)** cluster → pick a region close to you → click **Create Deployment**.
3. **Create a database user** (Atlas asks you right away):
   - Username: e.g. `student`
   - Password: click **Autogenerate** and **copy it somewhere safe**
   - Click **Create Database User**
4. **Allow network access**:
   - Left menu → **Network Access** → **Add IP Address**
   - Click **Allow Access from Anywhere** (`0.0.0.0/0`) → **Confirm**
   - *(Fine for learning. In a real app, only allow your own server's IP.)*
5. **Get your connection string**:
   - Left menu → **Database** (or **Clusters**) → click **Connect** → **Drivers**
   - Copy the string. It looks like:
     ```
     mongodb+srv://student:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```

### 🔐 Forgot your database password?

The database password is **not** your Atlas website login password. It belongs to the **database user** you created in step 3 above. Atlas never shows it again, so if you lost it, set a new one:

1. Go to **https://cloud.mongodb.com** and log in.
2. Left menu → **Security** → **Database Access**.
3. Find your user (e.g. `student`) → click **Edit** → **Edit Password**.
4. Click **Autogenerate Secure Password** → **Copy** (or type your own; letters and numbers only).
5. Click **Update User** and wait about 30 seconds.
6. Put the new password in your `.env` file (Step 5).

> No database user yet? On the same page click **Add New Database User** → **Password** → enter a username and password → role **Read and write to any database** → **Add User**.

---

## 📂 Step 3 — Get the project onto your PC

Get the `vv-login` folder in **one** of these ways:

- **From a ZIP file** (shared by your teacher): unzip it somewhere easy to find, like `Documents/vv-login`.
- **From Git** (if the project is in a Git repository):
  ```bash
  git clone <repository-url> vv-login
  ```

Then open it in VS Code:

1. **File → Open Folder…** → choose the `vv-login` folder.
2. Open the terminal inside VS Code: **View → Terminal** (or press <kbd>Ctrl</kbd> + <kbd>`</kbd>).
3. Check you're in the right folder. You should see `package.json` when you list the files:
   - macOS / Linux: `ls`
   - Windows: `dir`

> 💡 If the folder you received has a `node_modules` folder inside, you can delete it. `bun install` creates a fresh one in the next step.

---

## 📦 Step 4 — Install the project's packages

In the VS Code terminal (inside the `vv-login` folder), run:

```bash
bun install
```

This reads `package.json` and downloads the packages we need:

| Package | Purpose |
|---------|---------|
| `express` | Creates the backend API routes |
| `mongoose` | Lets us talk to MongoDB easily (it includes its own types) |
| `react` and `react-dom` | Build and render the frontend interface |
| `vite` | Runs the frontend development server and builds production assets |

These **dev dependencies** are only used while coding, to check types:

| Package | Purpose |
|---------|---------|
| `typescript` | Gives us the `tsc` type checker |
| `@types/express` | Type information for Express (what `req` and `res` contain) |
| `@types/bun` | Type information for Bun (`Bun.password`, …) |

And these come **built into Bun**, so there's nothing extra to install:

| Bun feature | Purpose |
|-------------|---------|
| Runs `.ts` files | No need to compile TypeScript before running |
| `Bun.password` | Scrambles (hashes) passwords so we never store the real password |
| Automatic `.env` loading | Reads secret settings from the `.env` file |

> 💡 Starting a project from scratch? You'd run `bun init`, then `bun add express mongoose`, then `bun add -d typescript @types/express @types/bun`.

---

## 🔑 Step 5 — Add your connection string (`.env` file)

1. Make a copy of `.env.example` and name it **`.env`** (exactly that, with the dot).
2. Paste your Atlas connection string into `MONGODB_URI`:
   - Replace `<db_password>` with your database user's password
   - Add the database name **`vvlogin`** right after `.net/`

```env
MONGODB_URI=mongodb+srv://student:MyPass123@cluster0.abcde.mongodb.net/vvlogin?retryWrites=true&w=majority
PORT=3000
```

> 💡 **Creating the file:** in VS Code, right-click `.env.example` → **Copy**, then right-click the empty space → **Paste**, then right-click the copy → **Rename** → type `.env`. Windows File Explorer can hide the extension and save it as `.env.txt` by mistake, so it's easiest to do this in VS Code.

> ⚠️ **Never share or upload your `.env` file.** It contains your password. `.gitignore` already keeps it out of Git.

---

## ▶️ Step 6 — Start the server

Open two VS Code terminals. Start the API in the first:

```bash
bun start
```

After it connects to MongoDB, start the React frontend in the second:

```bash
bun run dev:frontend
```

Open **http://localhost:5173** in your browser. The backend API remains available at **http://localhost:3000**.

> ⚠️ **Keep the terminal open.** The server only runs while this terminal is open. If you close it, the website stops working.

### Stop the server

Click inside the terminal and press <kbd>Ctrl</kbd> + <kbd>C</kbd> (on Mac too, not Cmd). You'll get your terminal prompt back.

### Start it again next time

1. Open the `vv-login` folder in VS Code.
2. **View → Terminal** and run `bun start` for the backend.
3. Open a second terminal and run `bun run dev:frontend`.

You don't need to run `bun install` or create `.env` again. Those were one-time steps.

### Everyday commands

| Command | What it does |
|---------|--------------|
| `bun start` | Start the backend API |
| `bun run dev:backend` | Start the backend and restart when server files change |
| `bun run dev:frontend` | Start the Vite frontend with hot reload |
| `bun run build:frontend` | Build the frontend into `frontend/dist` |
| `bun run typecheck` | Check the code for TypeScript mistakes |
| <kbd>Ctrl</kbd> + <kbd>C</kbd> | Stop the server |

> 💡 Vite automatically refreshes the browser when you change frontend files.

### Open it from your phone (optional)

Your phone or another laptop can open the app too, if it's on the **same Wi-Fi** as your PC:

1. Find your PC's local IP address:
   - **Windows:** run `ipconfig` and look for **IPv4 Address** (e.g. `192.168.1.25`)
   - **macOS:** run `ipconfig getifaddr en0`
   - **Linux:** run `hostname -I`
2. On the phone, open `http://192.168.1.25:5173` (use your own IP).
3. On Windows, if a **firewall** popup asks about Bun, click **Allow** (Private networks).

> 💡 This only works on the same network. To put the app on the internet for anyone to use, you would need to deploy it to a hosting service. That's a good next project!

### Check your types

Bun runs TypeScript **without** checking the types, so it's fast. To find type mistakes, run:

```bash
bun run typecheck
```

No output means no mistakes. 🎉 VS Code also shows the same errors as red squiggly lines while you type.

**Try it:** in `backend/routes/auth.ts`, change `user.name` to `user.nmae` and run `bun run typecheck`. TypeScript tells you `nmae` doesn't exist on a user. Change it back afterwards!

---

## 🧪 Step 7 — Try it out

1. Click **Sign Up**, enter a name, email and password → **Create Account**
2. You'll be switched to **Login** — log in with the same email and password
3. You'll see the **Dashboard** with your name. Open **Profile** at the top-right to view or edit your name, department and email. Editing requires your current password. Click **Logout** to go back, or enter your password under **Delete account** and confirm to permanently remove your MongoDB account.

**See your data in Atlas:** Atlas → **Database** → **Browse Collections** → `vvlogin` → `users`.
You'll see your user, and the password will look like `$argon2id$v=19$m=65536...` — that's the **hash**, not the real password. 🔒

✅ **Setup complete!** Your local server is working and saving data to MongoDB Atlas.

---

## 🏫 Tips for classrooms and labs

- **One Atlas cluster for the whole class?** That works. Give each student their own database name in the connection string so their users don't mix:
  `...mongodb.net/vvlogin_ravi?retryWrites=true...`, `...mongodb.net/vvlogin_asha?...`
- **College Wi-Fi blocks MongoDB?** You'll see `timed out` or `ECONNREFUSED`. Try a mobile hotspot, or ask the lab admin to allow outgoing port **27017**.
- **Lab PCs without admin rights?** The Bun installer installs into your user folder, so it usually doesn't need admin rights.
- **Two backend projects on port 3000?** Change `PORT=3001` in `.env` and update the `/api` proxy target in `frontend/vite.config.ts`.
- **Never share `.env`** in chat groups or upload it to GitHub. It contains the database password.

---

## 🧠 How it works (the flow)

```
 Browser (React app on :5173)          Backend API (:3000)              MongoDB Atlas
 ────────────────────────────          ───────────────────              ─────────────
 Page loads
   └─ Vite serves React application
       └─ /api requests are proxied ───▶ backend/server.ts

 Fill Sign Up form
   └─ fetch POST /api/signup  ───────────▶ backend/routes/auth.ts
                                            • check fields
                                            • is email already used? ─────▶ findOne()
                                            • Bun.password.hash(password)
                                            • save user  ─────────────────▶ users collection
   ◀──────────── "Signup successful!" ─────┘

 Fill Login form
   └─ fetch POST /api/login   ───────────▶ backend/routes/auth.ts
                                            • find user by email ─────────▶ findOne()
                                            • Bun.password.verify(password, hash)
   ◀──────────── "Welcome back!" + user ───┘
   └─ save user in localStorage → navigate to /dashboard

Delete account
   └─ fetch DELETE /api/account/:id ─────▶ backend/routes/auth.ts
                                            • verify password
                                            • remove user ────────────────▶ users collection
   ◀──────────── deletion result ──────────┘

Edit profile
   └─ fetch PUT /api/account/:id ─────────▶ backend/routes/auth.ts
                                            • verify password
                                            • update name, department, email ─▶ users collection
   ◀──────────── updated profile ──────────┘
```

### Key ideas to understand

- **API route** — a URL the browser sends data to (`/api/signup`, `/api/login`). The server replies with JSON.
- **Schema / Model** — `backend/models/User.ts` defines the fields every user has: `name`, `email`, `password`.
- **Password hashing** — `Bun.password.hash()` turns `MyPass123` into a scrambled string. On login, `Bun.password.verify()` checks if the typed password matches the hash. Even if someone sees the database, they can't read the passwords.
- **`unique: true`** on email — two people cannot register with the same email.
- **Same error for wrong email or wrong password** — "Invalid email or password". This way, attackers can't find out which emails are registered.
- **`.env`** — keeps secrets out of your code. Bun loads it automatically when the app starts.

### TypeScript ideas used in this project

| Idea | Example | Where |
|------|---------|-------|
| **Type annotation** | React event handlers and API data have explicit types | `frontend/src/App.tsx` |
| **Interface** (the shape of an object) | `interface PublicUser { id: string; name: string; email: string }` | `shared/types.ts` |
| **Optional field** | `user?: PublicUser` → may be missing | `shared/types.ts` |
| **Union type** | `string \| null` → a string *or* null | `frontend/src/App.tsx` |
| **Generics** (a type inside `< >`) | `new Schema<IUser>(...)` | `backend/models/User.ts` |
| **Typed request / response** | `Request<{}, ApiResponse, Partial<SignupBody>>` | `backend/routes/auth.ts` |
| **`Partial<T>`** | every field of `T` becomes optional | `backend/routes/auth.ts` |
| **`import type`** | imports only types, so nothing is added to the final JavaScript | everywhere |
| **JSX** | React elements use HTML-like syntax in TypeScript | `frontend/src/App.tsx` |

💡 **Why `shared/types.ts`?** The server and the browser both import the same `ApiResponse` and `SignupBody` types. If you rename a field on one side, `bun run typecheck` shows an error on the other side too, so they can't drift apart.

💡 **Why React and Vite?** React renders the UI from components, while Vite serves and bundles the separate frontend. The backend only handles API requests.

---

## 🛠️ Common problems

| Problem | Fix |
|---------|-----|
| `bun: command not found` | Bun isn't installed, or the terminal was opened before installing. Close and reopen the terminal (see Step 1). |
| `MONGODB_URI is missing` | You haven't created the `.env` file, it's named wrong (`.env.txt`, `env`), or you ran `bun start` from a different folder. |
| `Bun is not defined` / `Unknown file extension ".ts"` | You ran the app with `node` instead of `bun`. Always use `bun start`. |
| Frontend does not open | Start it separately with `bun run dev:frontend`, then open `http://localhost:5173`. |
| Frontend says it cannot reach the server | Start the backend with `bun start` and check that `PORT` in `.env` matches the proxy target in `frontend/vite.config.ts`. |
| Red squiggles in VS Code but the app runs fine | That's a type error. Bun doesn't check types, but you should still fix it. Run `bun run typecheck` to see the full message. |
| VS Code says `Cannot find name 'Bun'` | Run `bun install` so `@types/bun` is installed, then reload VS Code (**Cmd/Ctrl+Shift+P → Reload Window**). |
| `bad auth : authentication failed` | Wrong username/password in the connection string. Reset the password (see [Forgot your database password?](#-forgot-your-database-password)). |
| `Could not connect ... timed out` / `ECONNREFUSED` | Your IP isn't allowed. Atlas → **Network Access** → add `0.0.0.0/0`. Some college/office Wi-Fi blocks MongoDB — try a mobile hotspot. |
| Password contains `@`, `#`, `/` etc. | These break the URL. Use a password with only letters and numbers, or URL-encode it (`@` → `%40`). |
| `Cannot find module 'express'` | Run `bun install` inside the `vv-login` folder. |
| `EADDRINUSE: port 3000` | Something else uses port 3000. Change `PORT=3001` in `.env`. |
| Page says "Cannot reach the server" | Check that both the backend (`bun start`) and frontend (`bun run dev:frontend`) are running. |
| Phone can't open `http://<your-IP>:5173` | Start Vite with `bun run dev:frontend -- --host 0.0.0.0`, then check the phone is on the same Wi-Fi and the firewall allows the connection. |
| `package.json not found` / `Script not found "start"` | Your terminal is in the wrong folder. Open the `vv-login` folder itself in VS Code (Step 3). |

---

## 🚀 Challenges (try these next!)

1. Add a **"Confirm password"** field to the signup form and check both match.
2. Show the user's **signup date** (`createdAt`) on the dashboard.
3. Add a **phone number** field to the User model and the form. *(Hint: add it to `IUser`, the schema, `SignupBody` and `PublicUser`, then let `bun run typecheck` tell you what else needs updating.)*
4. Use **JWT (JSON Web Tokens)** or **express-session** so the server — not just `localStorage` — knows who is logged in.
5. Add a **"Show password"** 👁️ toggle button.

> ℹ️ **Note for learners:** This project keeps the login state in `localStorage` to stay simple. Real apps use sessions or tokens so the server can protect private pages — that's Challenge 4!
