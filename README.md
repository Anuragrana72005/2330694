# Logging Middleware

Reusable logging package that sends logs to 
Affordmed evaluation server.

## Usage

```javascript
const { Log, setToken } = require('./logging_middleware')

// Set token once at startup
setToken(process.env.ACCESS_TOKEN)

// Use throughout your code
await Log("backend", "info", "route", 
  "GET /api/notifications called")

await Log("backend", "error", "db", 
  "MongoDB connection failed")

await Log("frontend", "info", "component", 
  "NotificationCard rendered")
```

## Parameters
| Param | Values |
|-------|--------|
| stack | "backend" or "frontend" |
| level | "debug","info","warn","error","fatal" |
| package | see allowed list below |
| message | descriptive string |

## Backend Packages
cache, controller, cron_job, db, domain, 
handler, repository, route, service

## Frontend Packages  
api, component, hook, page, state, style

## Shared Packages
auth, config, middleware, utils
