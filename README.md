<div align="center">

<img src="docs/banner.svg" alt="shrcode" width="100%">

### Open a link. Share it. Write code together.

[**🚀 Live Demo**](https://shrcode.vercel.app) &nbsp;•&nbsp; [**✨ Features**](#-features) &nbsp;•&nbsp; [**🗺️ How it works**](#️-how-it-works) &nbsp;•&nbsp; [**⚙️ Setup**](#️-setup)

</div>

---

## ✨ Features

| | |
|---|---|
| ⚡ **Live editing**<br>Changes merge as everyone types | 🖱️ **Live cursors**<br>Names and colors for each person |
| 🔗 **Instant pages**<br>Any URL is a page; new links have 8 letters | 🙋 **No sign-up**<br>Join as Anonymous, rename any time |
| 🎨 **Themes**<br>System, light, dark, Dracula, Nord and more | 🛠️ **Your editor**<br>Fonts, wrapping, minimap, indent guides |
| 📤 **Share and export**<br>Link, QR code, copy all, download | 💾 **Auto save**<br>Retries on failure; empty pages are removed |
| 🕘 **Recent sessions**<br>Kept only on your device | 📱 **Mobile friendly**<br>Compact header for phones |

## 🧭 User journey

```mermaid
flowchart LR
    A([🏠 Home]) --> B[➕ New session] --> C[📨 Invite by link or QR] --> D[👥 Code together] --> E[💾 Saved]
    E -. open the link again .-> D
```

## 🗺️ How it works

```mermaid
flowchart LR
    You["💻 Your browser<br>CodeMirror + Yjs"] <-- edits and cursors --> RT{{"📡 Supabase Realtime"}}
    RT <--> Friend["📱 Friend's browser"]
    You -- save after a pause --> DB[("🗄️ Supabase database")]
    DB -- load on open --> You
    Vercel["▲ Vercel"] -. serves the app .-> You
```

## 🧰 Built with

| Layer | Technology |
|---|---|
| 🖼️ App | Next.js 16, React, TypeScript, Tailwind CSS |
| ✍️ Editor | CodeMirror 6 |
| 🔄 Collaboration | Yjs, a custom Supabase Broadcast provider |
| 🗄️ Data | Supabase |
| ☁️ Hosting | Vercel |

## ⚙️ Setup

> Needs Node.js 20.9+ and a Supabase project.

**1️⃣ Install**

```bash
git clone https://github.com/imamuddin799/shrcode.git
cd shrcode
npm install
```

**2️⃣ Database:** run `supabase/schema.sql` in the Supabase SQL Editor.

**3️⃣ Keys:** create `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://yourprojectid.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

> [!CAUTION]
> Never put a secret key (`sb_secret_...`) here. These values are visible in the browser.

**4️⃣ Run:** `npm run dev`, then open http://localhost:3000

## ☁️ Deploy with Vercel CLI

```bash
npm install -g vercel
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY production
vercel --prod
```

Answer **No** to “Store as sensitive?”.

## 📁 Project structure

```
📦 shrcode
 ┣ 📂 app          pages and styles
 ┣ 📂 components   editor, demo, dialogs, icons
 ┣ 📂 lib          Supabase client, sync, editor theme
 ┣ 📂 supabase     schema.sql
 ┗ 📂 docs         banner
```

## 🚧 Good to know

> [!WARNING]
> Anyone with a link, or who guesses it, can read and edit the page. Do not store secrets.

- Up to 30 new sessions can be saved per minute across the whole app.
- Sessions of about 12,00,000 characters can be saved; the stored data is capped at 10 MB.
- Supabase free projects can pause after a week of inactivity.

<details>
<summary><b>🩺 Troubleshooting</b></summary>

- **`supabaseUrl is required`:** the file must be `.env.local`, beside `package.json`. Restart the server.
- **Could not load this page:** check the keys, run `schema.sql` and make sure the project is not paused.

</details>

---

<div align="center">

Made with ❤️ by **Imamuddin Ansari**

[🐙 GitHub](https://github.com/imamuddin799)

</div>