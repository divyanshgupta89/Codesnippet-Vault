# CodeSnippet Vault - Resume Ready MERN Project

A polished full-stack developer productivity tool where users can securely save, organize, search, version and share reusable code snippets.

This upgraded version is designed to look much stronger than a basic CRUD app on a 10 LPA resume.

## Why this version is resume-worthy

- JWT based signup/login system
- Password hashing using bcryptjs
- User-specific protected snippets
- Clean Express MVC structure
- MongoDB/Mongoose models with validation and indexes
- Advanced backend search, filters, sorting and pagination
- Public/private snippets with shareable public link
- Favorite and pinned snippets
- Copy-to-clipboard tracking
- Version history on every edit
- Dashboard stats and premium React UI
- Environment variable based configuration
- No hardcoded MongoDB password
- No node_modules in final ZIP

## Folder structure

```txt
codesnippet-vault-8-10/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      utils/
      app.js
      server.js
    .env.example
    package.json
  frontend/
    public/
    src/
      api.js
      App.js
      constants.js
      index.js
      styles.css
    .env.example
    package.json
```

## Local setup

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Update `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173` and backend runs on `http://localhost:5000`.

## Main API routes

### Auth

```txt
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

### Snippets

```txt
GET    /api/snippets?search=&language=&category=&tag=&sort=&page=&limit=
POST   /api/snippets
GET    /api/snippets/:id
PUT    /api/snippets/:id
DELETE /api/snippets/:id
PATCH  /api/snippets/:id/favorite
PATCH  /api/snippets/:id/pin
PATCH  /api/snippets/:id/share
POST   /api/snippets/:id/copy
GET    /api/snippets/:id/versions
```

### Public and stats

```txt
GET /api/public/snippets/:shareId
GET /api/stats
GET /api/health
```

## Resume bullet points

Use these after deployment:

- Built CodeSnippet Vault, a secure MERN developer tool for saving, searching, versioning and sharing reusable code snippets.
- Implemented JWT authentication, bcrypt password hashing, protected REST APIs and user-specific MongoDB data isolation.
- Added advanced backend search with filters for language, category, tags, favorites, pinned snippets, sorting and pagination.
- Developed public/private share links, copy tracking, snippet version history and a responsive React dashboard.
- Structured backend using MVC architecture with controllers, routes, middleware, validation, centralized error handling and environment-based config.

## Suggested deployment

- Frontend: Vercel / Netlify
- Backend: Render / Railway
- Database: MongoDB Atlas

When deployed, update:

- `frontend/.env` → `VITE_API_URL=https://your-backend-url.com/api`
- `backend/.env` → `CLIENT_URL=https://your-frontend-url.com`

## Important security note

Your old project had a hardcoded MongoDB URI and password. Rotate/change that MongoDB password immediately in MongoDB Atlas before pushing anything to GitHub.
