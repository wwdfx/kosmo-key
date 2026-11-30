# Kosmo Key — Frontend Developer Guide (Trainee)

Welcome! This `frontend/` directory is your workspace for building the **Kosmo Key — The Source** user interface in **React + TypeScript**.

---

## 1. Where You Should Work

All of your code should live inside `frontend/`:

- **`frontend/public/assets/`**: Place all exported images, backgrounds, and SVG icons from Figma here (e.g., `hero-moss.png`, `micelio-roots.png`, `logo.png`). Reference them in JSX as `/assets/<filename>`.
- **`frontend/src/components/`**: Build modular, reusable components here:
  - `Navbar.tsx` — Top header with the `KOSMO KEY` logo, User & Bag icons, and navigation items (`SERVICIOS`, `TERAPIAS`, `CONÓCENOS`, `PRODUCTOS`, `SANCTUARY`).
  - `Hero.tsx` — Hero section featuring the moss background, `"THE SOURCE"` headline, `"Vuelve al lugar donde todo comienza"` subtitle, and the rounded `"ACCESO PRIORITARIO"` CTA button.
  - `CourseCatalog.tsx` & `CourseCard.tsx` — E-commerce course grid rendered over the lower mycelium roots background.
  - `CartModal.tsx` / `PriorityAccessModal.tsx` — Interactive modals/drawers for priority registration and course checkout.
- **`frontend/src/pages/`**: Page-level views if you split the application into multiple views.
- **`frontend/src/api/client.ts`**: Add or extend typed `fetch` calls to communicate with the backend (`/api/*`).
- **`frontend/src/types/api.ts`**: Keep TypeScript interfaces aligned with the backend API responses.

---

## 2. Figma Design Specs

- **Figma File**: [Kosmokey Design (Node 1-2)](https://www.figma.com/design/lRuObcYPhBvehszqhP5TES/Kosmokey?node-id=1-2)
- **Canvas Size**: `1440px` desktop reference width (`#000000` black base background).
- **Typography** (already loaded in `frontend/index.html` via Google Fonts):
  - **Primary / Headings**: `'Nunito Sans', sans-serif`
    - Navigation links (`12px`–`13px`, letter-spacing `0.6px`)
    - Hero Title (`"THE SOURCE"`): `64px`, extra-black weight (`900+`), letter-spacing `3.2px`, wide variation (`font-variation-settings: "YTLC" 500, "wdth" 125`)
    - CTA Button (`"ACCESO PRIORITARIO"`): `20px`, letter-spacing `1px`, pill border-radius `100px`
  - **Display / Subtitle**: `'Red Hat Display', sans-serif`
    - Hero Subtitle (`"Vuelve al lugar donde todo comienza"`): `40px`, regular weight (`400`), line-height `60px`, letter-spacing `2px`, right-aligned.

---

## 3. Running & Verifying Your Work

1. Start the backend server from the repo root (so `/api/courses` works):
   ```bash
   npm run dev:backend
   ```
2. Start the frontend Vite server:
   ```bash
   cd frontend
   npm run dev
   ```
3. Before opening a Pull Request, always verify that TypeScript compiles cleanly with zero errors:
   ```bash
   npm run typecheck
   npm run build
   ```

---

## 4. Git Workflow & Environments (`test` vs `main`)

We use two live environments with automatic CI/CD deployment from GitHub Actions:

| Branch | Environment | Live Domain | Purpose |
| :--- | :--- | :--- | :--- |
| **`test`** | **Pre-Production / Staging** | **https://kosmokey.cloud** | All new frontend features, UI updates, and API integrations are merged and tested here first. |
| **`main`** | **Production** | **https://kosmokey.es** | Stable production release. Only promoted from `test` after review. |

### How to Work as the Frontend Developer:

1. **Sync with the `test` branch** before starting a new task:
   ```bash
   git fetch origin
   git checkout test
   git pull origin test
   ```
2. **Work on your `frontend` branch** (or a feature branch branched off `test`):
   ```bash
   git checkout -B frontend
   ```
3. **Verify your build locally** before pushing:
   ```bash
   cd frontend
   npm run typecheck
   npm run build
   ```
4. **Push and open a Pull Request into `test`** (not `main`):
   ```bash
   git add frontend/
   git commit -m "feat(frontend): description of changes"
   git push -u origin frontend
   ```
   - On GitHub, open your Pull Request with **`base: test`** ← **`compare: frontend`**.
   - As soon as your PR is merged into **`test`**, GitHub Actions automatically builds and deploys it to **https://kosmokey.cloud** within ~40 seconds so you can test it live!
