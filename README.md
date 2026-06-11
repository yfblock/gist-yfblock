# Code Snippets Manager

A lightweight code snippets manager with web UI, designed for single-user use with future MCP/skill integration.

## Features

- View all code snippets without authentication
- Add, edit, delete snippets after login
- Search by title, description, or code
- Copy code to clipboard with one click
- Syntax highlighting for 20+ languages
- Support for SQLite (default) and MySQL databases
- RESTful API for future MCP/skill integration

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment:
   ```bash
   cp .env.example .env
   ```

3. Generate admin password hash:
   ```bash
   node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('your-password', 10).then(console.log)"
   ```
   Add the hash to `.env` as `ADMIN_PASSWORD_HASH`

4. Start development server:
   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Database

### SQLite (Default)
```bash
DB_TYPE=sqlite
DB_URL=./data/snippets.db
```

### MySQL
```bash
DB_TYPE=mysql
DB_URL=mysql://user:password@localhost:3306/snippets
```

### Migrations
```bash
npm run db:generate
npm run db:migrate
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with password
- `POST /api/auth/logout` - Logout
- `GET /api/auth/status` - Check authentication status

### Snippets
- `GET /api/snippets` - List all snippets (supports `?search=` query)
- `GET /api/snippets/:id` - Get single snippet
- `POST /api/snippets` - Create snippet (requires auth)
- `PUT /api/snippets/:id` - Update snippet (requires auth)
- `DELETE /api/snippets/:id` - Delete snippet (requires auth)

### Request/Response Format
```json
{
  "title": "Snippet Title",
  "description": "Optional description",
  "code": "console.log('hello')",
  "language": "javascript"
}
```

## MCP/Skill Integration

The REST API is designed for easy integration with LLM tools:

1. **Read operations** (no auth): Can be used directly by MCP tools
2. **Write operations** (auth required): Use session cookie from login

### Example MCP Tool Usage
```
GET /api/snippets?search=javascript
GET /api/snippets/123
```

## Development

```bash
npm run dev        # Start dev server with hot reload
npm run build      # Build for production
npm run start      # Start production server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript type checking
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_TYPE` | Database type: `sqlite` or `mysql` | `sqlite` |
| `DB_URL` | Database URL or file path | `./data/snippets.db` |
| `ADMIN_PASSWORD_HASH` | Bcrypt hash of admin password | (required) |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
