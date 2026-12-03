# Lab 09 - Cookies with Express

In this lab, you will learn how to work with **HTTP cookies** in Express using
the `cookie-parser` middleware. You will build a simple application that
demonstrates cookie creation, reading, and deletion.

## 1. What are Cookies?

Cookies are small data files stored on the client (browser) and sent with every
HTTP request to the server. They are useful for:

- Storing user preferences
- Tracking user sessions
- Personalizing content
- Maintaining state across requests

## Exercise 1.1 - Project Setup

Create a new directory:

```bash
mkdir lab09-cookies
cd lab09-cookies
```

Initialize the project and install dependencies:

```bash
npm init -y
npm install express hbs cookie-parser
npm pkg set type=module scripts.start="node app.js"
```

Create the following directory structure:

```text
lab09-cookies/
├── app.js
├── views/
│   ├── home.hbs
│   └── preferences.hbs
├── public/
│   └── style.css (optional)
└── package.json
```

## Exercise 1.2 - Create the Express Application

Create `app.js`:

```javascript
import express from 'express'
import hbs from 'hbs'
import cookieParser from 'cookie-parser'

const app = express()
const PORT = 3000

// Register Handlebars helper for equality comparison
hbs.registerHelper('eq', (a, b) => a === b)

// Middleware
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

// Set view engine
app.set('view engine', 'hbs')
app.set('views', './views')

// Routes
app.get('/', (req, res) => {
  res.render('home', {
    cookies: req.cookies
  })
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
```

## Exercise 1.3 - Create the Home View

Create `views/home.hbs`:

```handlebars
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cookie Management</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 800px;
      margin: 50px auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 { color: #333; }
    .section {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    .section:last-child { border-bottom: none; }
    form { display: flex; flex-direction: column; gap: 10px; }
    input, button {
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    button {
      background-color: #007bff;
      color: white;
      cursor: pointer;
      border: none;
    }
    button:hover { background-color: #0056b3; }
    .cookie-list {
      background-color: #f9f9f9;
      padding: 15px;
      border-radius: 4px;
      border-left: 4px solid #007bff;
    }
    .cookie-item {
      display: flex;
      justify-content: space-between;
      padding: 10px;
      background: white;
      margin-bottom: 10px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }
    .cookie-value { word-break: break-all; }
    .delete-btn {
      background-color: #dc3545;
      padding: 4px 8px;
      font-size: 12px;
    }
    .delete-btn:hover { background-color: #c82333; }
    .empty-message {
      color: #999;
      font-style: italic;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🍪 Cookie Management</h1>

    <!-- Set Cookie Section -->
    <div class="section">
      <h2>Set a Cookie</h2>
      <form action="/set-cookie" method="POST">
        <input 
          type="text" 
          name="cookieName" 
          placeholder="Cookie name" 
          required
        >
        <input 
          type="text" 
          name="cookieValue" 
          placeholder="Cookie value" 
          required
        >
        <input 
          type="number" 
          name="maxAge" 
          placeholder="Max age in seconds (optional)" 
          min="1"
        >
        <button type="submit">Set Cookie</button>
      </form>
    </div>

    <!-- Current Cookies Section -->
    <div class="section">
      <h2>Current Cookies</h2>
      {{#if cookies}}
        <div class="cookie-list">
          {{#each cookies}}
            <div class="cookie-item">
              <div>
                <strong>{{@key}}:</strong>
                <span class="cookie-value">{{this}}</span>
              </div>
              <form action="/delete-cookie" method="POST" style="margin: 0;">
                <input type="hidden" name="cookieName" value="{{@key}}">
                <button type="submit" class="delete-btn">Delete</button>
              </form>
            </div>
          {{/each}}
        </div>
      {{else}}
        <p class="empty-message">No cookies set yet</p>
      {{/if}}
    </div>

    <!-- Clear All Cookies Section -->
    <div class="section">
      <form action="/clear-cookies" method="POST">
        <button type="submit" style="background-color: #6c757d;">Clear All Cookies</button>
      </form>
    </div>

    <!-- Preferences Section -->
    <div class="section">
      <h2>User Preferences</h2>
      <p><a href="/preferences">Manage preferences</a></p>
    </div>
  </div>
</body>
</html>
```

## Exercise 2.1 - Set Cookie Route

Add this route to `app.js` to handle cookie creation:

```javascript
app.post('/set-cookie', (req, res) => {
  const { cookieName, cookieValue, maxAge } = req.body

  if (!cookieName || !cookieValue) {
    return res.status(400).send('Cookie name and value are required')
  }

  // Set cookie with optional max age (in milliseconds)
  const options = {}
  if (maxAge) {
    options.maxAge = parseInt(maxAge) * 1000
  }

  res.cookie(cookieName, cookieValue, options)
  res.redirect('/')
})
```

## Exercise 2.2 - Delete Cookie Route

Add this route to handle cookie deletion:

```javascript
app.post('/delete-cookie', (req, res) => {
  const { cookieName } = req.body

  if (!cookieName) {
    return res.status(400).send('Cookie name is required')
  }

  // Clear the cookie
  res.clearCookie(cookieName)
  res.redirect('/')
})
```

## Exercise 2.3 - Clear All Cookies Route

Add this route to delete all cookies at once:

```javascript
app.post('/clear-cookies', (req, res) => {
  // Get all cookie names
  const cookieNames = Object.keys(req.cookies)

  // Clear each cookie
  cookieNames.forEach(cookieName => {
    res.clearCookie(cookieName)
  })

  res.redirect('/')
})
```

## Exercise 3.1 - User Preferences Page

Create `views/preferences.hbs`:

```handlebars
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>User Preferences</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      max-width: 600px;
      margin: 50px auto;
      padding: 20px;
      background-color: #f5f5f5;
    }
    .container {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h1 { color: #333; }
    .preference-group {
      margin-bottom: 20px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }
    .preference-group:last-child { border-bottom: none; }
    label {
      display: block;
      margin-bottom: 8px;
      font-weight: bold;
      color: #333;
    }
    select, input {
      width: 100%;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .radio-group {
      display: flex;
      gap: 20px;
      margin-top: 10px;
    }
    .radio-group label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 0;
    }
    .radio-group input {
      width: auto;
    }
    button {
      background-color: #007bff;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      margin-right: 10px;
    }
    button:hover { background-color: #0056b3; }
    .back-btn {
      background-color: #6c757d;
    }
    .back-btn:hover { background-color: #5a6268; }
    .button-group { margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>⚙️ User Preferences</h1>

    <form action="/save-preferences" method="POST">
      <!-- Theme Preference -->
      <div class="preference-group">
        <label>Theme:</label>
        <div class="radio-group">
          <label>
            <input 
              type="radio" 
              name="theme" 
              value="light" 
              {{#if (eq preferences.theme "light")}}checked{{/if}}
            >
            Light
          </label>
          <label>
            <input 
              type="radio" 
              name="theme" 
              value="dark" 
              {{#if (eq preferences.theme "dark")}}checked{{/if}}
            >
            Dark
          </label>
        </div>
      </div>

      <!-- Language Preference -->
      <div class="preference-group">
        <label for="language">Language:</label>
        <select name="language">
          <option value="en" {{#if (eq preferences.language "en")}}selected{{/if}}>English</option>
          <option value="pt" {{#if (eq preferences.language "pt")}}selected{{/if}}>Português</option>
          <option value="es" {{#if (eq preferences.language "es")}}selected{{/if}}>Español</option>
          <option value="fr" {{#if (eq preferences.language "fr")}}selected{{/if}}>Français</option>
        </select>
      </div>

      <!-- Font Size Preference -->
      <div class="preference-group">
        <label for="fontSize">Font Size:</label>
        <select name="fontSize">
          <option value="small" {{#if (eq preferences.fontSize "small")}}selected{{/if}}>Small (12px)</option>
          <option value="medium" {{#if (eq preferences.fontSize "medium")}}selected{{/if}}>Medium (14px)</option>
          <option value="large" {{#if (eq preferences.fontSize "large")}}selected{{/if}}>Large (16px)</option>
        </select>
      </div>

      <!-- Notifications Preference -->
      <div class="preference-group">
        <label>
          <input 
            type="checkbox" 
            name="notifications" 
            value="on" 
            {{#if (eq preferences.notifications "on")}}checked{{/if}}
          >
          Enable notifications
        </label>
      </div>

      <div class="button-group">
        <button type="submit">Save Preferences</button>
        <a href="/" style="text-decoration: none;">
          <button type="button" class="back-btn">Back</button>
        </a>
      </div>
    </form>
  </div>
</body>
</html>
```

## Exercise 3.2 - Preferences Routes

Add these routes to `app.js`:

```javascript
app.get('/preferences', (req, res) => {
  // Parse preferences from cookies
  let preferences = {
    theme: 'light',
    language: 'en',
    fontSize: 'medium',
    notifications: 'off'
  }
  
  if (req.cookies.preferences) {
    try {
      preferences = JSON.parse(req.cookies.preferences)
    } catch (e) {
      // Keep defaults if JSON parsing fails
    }
  }

  res.render('preferences', {
    preferences: preferences
  })
})

app.post('/save-preferences', (req, res) => {
  const { theme, language, fontSize, notifications } = req.body

  // Create preferences object
  const preferences = {
    theme: theme || 'light',
    language: language || 'en',
    fontSize: fontSize || 'medium',
    notifications: notifications ? 'on' : 'off'
  }

  // Store preferences as a JSON string in a cookie
  // Set to expire in 30 days
  res.cookie('preferences', JSON.stringify(preferences), {
    maxAge: 30 * 24 * 60 * 60 * 1000
  })

  res.redirect('/preferences')
})
```

## Exercise 4.1 - Cookie Options

**Complete the following exercises:**

1. **Secure Cookies**: Modify the `/save-preferences` route to use the `secure`
   option. This flag tells the browser to only send the cookie over HTTPS. Test
   it with and without HTTPS.

   ```javascript
   res.cookie('preferences', JSON.stringify(preferences), {
     secure: true,  // Only sent over HTTPS
     httpOnly: true, // Not accessible from JavaScript
     sameSite: 'Strict'
   })
   ```

2. **Cookie Expiration**: Create a route `/set-session-cookie` that sets a
   cookie without an expiration time (session cookie). Create another route
   `/set-persistent-cookie` that sets a cookie that expires in 7 days.

3. **Domain and Path**: Experiment with the `domain` and `path` options:

   ```javascript
   res.cookie('name', 'value', {
     domain: 'example.com',
     path: '/api'
   })
   ```

## Exercise 4.2 - Cookie Security Best Practices  (Optional)

**Study and implement the following security practices:**

1. **HttpOnly Flag**: Prevents JavaScript from accessing the cookie, protecting
   against XSS attacks.

2. **Secure Flag**: Only sends the cookie over HTTPS connections.

3. **SameSite Attribute**: Prevents the browser from sending the cookie with
   cross-site requests (protects against CSRF attacks).

   - `Strict`: Cookie is only sent in first-party context
   - `Lax`: Cookie is sent with top-level navigations
   - `None`: Cookie is sent with any request (requires Secure flag)

## Exercise 5.1 - Signed Cookies

Modify `app.js` to use signed cookies (which prevents tampering):

```javascript
import cookieParser from 'cookie-parser'

app.use(cookieParser('your-secret-key'))

// Signed cookies
app.post('/set-signed-cookie', (req, res) => {
  res.cookie('signedData', 'some-sensitive-value', {
    signed: true,
    httpOnly: true
  })
  res.redirect('/')
})

// Read signed cookies - available in req.signedCookies
app.get('/verify-signed', (req, res) => {
  console.log('Signed cookies:', req.signedCookies)
  console.log('Regular cookies:', req.cookies)
  res.send('Check console for signed cookies')
})
```

## Exercise 6 - Developer Tools: Inspecting HTTP Cookies

In this exercise, you will use the browser's Developer Tools to observe HTTP
headers and understand how cookies are transmitted between client and server.

### Exercise 6.1 - Open Developer Tools

1. Start your application:
```bash
npm run dev
```

2. Open your browser and navigate to `http://localhost:3000`

3. Open Developer Tools:
   - **Chrome/Edge**: Press `F12` or `Ctrl+Shift+I` (Windows/Linux) or `Cmd+Option+I` (Mac)
   - **Firefox**: Press `F12` or `Ctrl+Shift+I` (Windows/Linux) or `Cmd+Option+I` (Mac)
   - **Safari**: Enable Developer Tools in Preferences → Advanced, then press `Cmd+Option+U`

4. Navigate to the **Network** tab

5. Check the box for **"Preserve log"** (keeps requests visible when navigating)

### Exercise 6.2 - Observe Cookie Headers

**Task**: Set a cookie and observe the HTTP headers.

1. In the browser, fill in the cookie form:
   - Cookie name: `username`
   - Cookie value: `john_doe`
   - Leave Max age empty (session cookie)
   - Click "Set Cookie"

2. In Developer Tools Network tab, find the POST request to `/set-cookie`

3. Click on the request to view details

4. Find the **Response Headers** section and answer:

   **Q1:** What is the `Set-Cookie` header value? Write it down:
   ```
   Set-Cookie: _______________________________________________
   ```

   **Q2:** What information does the `Set-Cookie` header contain?
   ```
   _______________________________________________
   ```

5. Now look at the GET request that follows (the redirect to `/`)

6. Find the **Request Headers** section and answer:

   **Q3:** What is the `Cookie` header value?
   ```
   Cookie: _______________________________________________
   ```

   **Q4:** Why is this cookie sent with every subsequent request?
   ```
   _______________________________________________
   ```

### Exercise 6.3 - Cookie with Expiration

**Task**: Set a cookie with an expiration time and observe the difference.

1. Set another cookie:
   - Cookie name: `sessionId`
   - Cookie value: `abc123xyz`
   - Max age: `3600` (1 hour)
   - Click "Set Cookie"

2. Find the POST request to `/set-cookie` in the Network tab

3. Look at the **Response Headers** → `Set-Cookie` header and answer:

   **Q5:** What additional information appears in this `Set-Cookie` header compared to the previous one?
   ```
   _______________________________________________
   ```

   **Q6:** What does `Max-Age=3600` mean?
   ```
   _______________________________________________
   ```

4. Close the developer tools and refresh the page (`F5` or `Cmd+R`)

5. Open developer tools again and go to the **Application** tab (Chrome) or **Storage** tab (Firefox)

6. Click on **Cookies** → `http://localhost:3000`

7. Answer:

   **Q7:** How many cookies are listed? List their names:
   ```
   _______________________________________________
   ```

   **Q8:** Which cookies have an expiration date? How can you tell?
   ```
   _______________________________________________
   ```

### Exercise 6.4 - Delete Cookie

**Task**: Delete a cookie and observe what happens in the HTTP headers.

1. Delete the `username` cookie by clicking its Delete button

2. Watch the Network tab - a new POST request to `/delete-cookie` appears

3. Find this request and look at the **Response Headers**

4. Answer:

   **Q9:** What is the `Set-Cookie` header when deleting a cookie?
   ```
   _______________________________________________
   ```

   **Q10:** Why is `Max-Age=0` used instead of just removing the cookie?
   ```
   _______________________________________________
   ```

5. Go back to **Application** → **Cookies** and answer:

   **Q11:** Is the `username` cookie still visible in the cookie storage?
   ```
   _______________________________________________
   ```

### Exercise 6.5 - Preferences with JSON Cookie

**Task**: Store complex data (JSON) in a cookie and observe it.

1. Navigate to `/preferences`

2. Change some preferences:
   - Theme: Dark
   - Language: Português
   - Font Size: Large
   - Notifications: Enable
   - Click "Save Preferences"

3. Open Developer Tools → **Network** tab

4. Find the POST request to `/save-preferences`

5. Look at **Response Headers** → `Set-Cookie` header and answer:

   **Q12:** How is the JSON data stored in the cookie? Can you see the actual values?
   ```
   _______________________________________________
   ```

6. Go to **Application** → **Cookies** → `http://localhost:3000`

7. Find the `preferences` cookie and answer:

   **Q13:** Click on the `preferences` cookie and describe its value:
   ```
   _______________________________________________
   ```

   **Q14:** Why is JSON used instead of storing individual cookies for each preference?
   ```
   _______________________________________________
   ```

### Exercise 6.6 - Cookie Attributes Deep Dive

**Task**: Understand cookie attributes by examining multiple requests.

1. Go back to the home page (`/`)

2. Set a new cookie:
   - Name: `testCookie`
   - Value: `testValue`
   - Leave Max age empty
   - Click "Set Cookie"

3. In Developer Tools Network tab, find the POST to `/set-cookie`

4. Click on the response and look for `Set-Cookie` header

5. Look at the cookie attributes (separated by `;`) and answer:

   **Q15:** List all the attributes shown in the `Set-Cookie` header:
   ```
   _______________________________________________
   ```

   **Q16:** Which attribute controls when the cookie is deleted?
   ```
   _______________________________________________
   ```

   **Q17:** Which attribute controls which domains can access this cookie?
   ```
   _______________________________________________
   ```

6. Go to **Application** → **Cookies** and find your cookie

7. Answer:

   **Q18:** What is the "Expires / Max-Age" value shown for a session cookie?
   ```
   _______________________________________________
   ```

### Exercise 6.7 - Cookie Size

**Task**: Understand cookie size limitations.

1. Go to the home page

2. Try to set a cookie with a very large value:
   - Name: `largeData`
   - Value: (paste a long string of 5000+ characters)
   - Click "Set Cookie"

3. Check the Network tab and answer:

   **Q19:** Did the cookie get set successfully? What do you observe?
   ```
   _______________________________________________
   ```

   **Q20:** Why might browsers limit cookie size?
   ```
   _______________________________________________
   ```

### Exercise 6.8 - Comparing Requests with and without Cookies

**Task**: Observe the difference in HTTP requests.

1. Open an **Incognito/Private** window

2. Navigate to `http://localhost:3000`

3. Open Developer Tools → **Network** tab

4. Click on any GET request and check the **Request Headers**

5. Answer:

   **Q21:** Is there a `Cookie` header in the request? Why?
   ```
   _______________________________________________
   ```

6. Set a cookie in this private window

7. Make a new request (refresh or click a link)

8. Find the new request and answer:

   **Q22:** Now is there a `Cookie` header? What changed?
   ```
   _______________________________________________
   ```

### Exercise 6.9 - Security: HttpOnly Flag

**Task**: Understand the difference between accessible and inaccessible cookies.

1. Go to the home page

2. Open **Developer Tools Console**

3. Try to access cookies with JavaScript:
   ```javascript
   console.log(document.cookie)
   ```

4. Answer:

   **Q23:** What appears in the console when you run this command?
   ```
   _______________________________________________
   ```

   **Q24:** Why don't you see the `preferences` cookie (which was set with `httpOnly: true`)?
   ```
   _______________________________________________
   ```

5. Set a new regular cookie from the form

6. Run `console.log(document.cookie)` again and answer:

   **Q25:** Can you see your newly created cookie in JavaScript?
   ```
   _______________________________________________
   ```

   **Q26:** What's the security benefit of the `httpOnly` flag?
   ```
   _______________________________________________
   ```

## Summary

You have learned:

- ✅ How to set, read, and delete cookies with Express
- ✅ How to use `cookie-parser` middleware
- ✅ Cookie options (maxAge, path, domain, secure, httpOnly, sameSite)
- ✅ Session cookies vs persistent cookies
- ✅ Signed cookies for security
- ✅ Security best practices for cookies
- ✅ **How to inspect cookies using browser Developer Tools**
- ✅ **How to read and understand HTTP headers related to cookies**
- ✅ **Why cookies work the way they do**

---

## 📚 Cookies Learning Summary

### What are Cookies?

**Cookies** are small pieces of data stored on the client's browser. The server
sends them via the `Set-Cookie` HTTP header, and the browser automatically
includes them in future requests via the `Cookie` HTTP header.

```mermaid
sequenceDiagram
    participant Browser as 🌐 Client Browser
    participant Server as 🖥️ Server
    
    rect rgb(220, 240, 255)
    note over Browser,Server: 1️⃣ Initial Request (No Cookies)
    Browser->>Server: GET /home
    Server->>Server: User logs in
    Server-->>Browser: 200 OK + Set-Cookie
    Browser->>Browser: 💾 Store cookie
    end
    
    rect rgb(220, 255, 220)
    note over Browser,Server: 2️⃣ Subsequent Request (With Cookies)
    Browser->>Server: GET /dashboard with Cookie
    Server->>Server: ✅ Verify cookie
    Server-->>Browser: 200 OK (authenticated)
    end
    
    rect rgb(255, 220, 220)
    note over Browser,Server: 3️⃣ Delete Cookie
    Browser->>Server: POST /logout
    Server-->>Browser: Set-Cookie with MaxAge=0
    Browser->>Browser: 🗑️ Delete cookie
    end
    
    rect rgb(255, 240, 200)
    note over Browser,Server: 4️⃣ Request Without Cookie
    Browser->>Server: GET /dashboard (no cookie)
    Server->>Server: ❌ Not authenticated
    Server-->>Browser: 401 Unauthorized
    end
```

### Key Concepts

#### 1. **Cookie Lifecycle**

```mermaid
graph LR
    A["1️⃣ Creation<br/>Server sends<br/>Set-Cookie header"] -->|Browser receives| B["2️⃣ Storage<br/>Browser stores<br/>in cookie jar"]
    B -->|Automatic| C["3️⃣ Transmission<br/>Browser sends<br/>Cookie header"]
    C -->|Each Request| D["4️⃣ Processing<br/>Server reads<br/>cookie value"]
    D -->|Automatic| C
    D -->|Expiration time reached| E["5️⃣ Deletion<br/>Browser removes<br/>cookie"]
    D -->|Server requests| F["6️⃣ Manual Delete<br/>Server sends<br/>MaxAge equals 0"]
    F -->|Browser processes| E
    
    style A fill:#e3f2fd
    style B fill:#e8f5e9
    style C fill:#fff3e0
    style D fill:#f3e5f5
    style E fill:#ffebee
    style F fill:#fce4ec
```

#### 2. **Cookie Types**

| Type | Lifespan | Use Case |
|------|----------|----------|
| **Session Cookie** | Until browser closes | Temporary user preferences |
| **Persistent Cookie** | Specified by `Max-Age` or `Expires` | Long-term preferences, user tracking |
| **Signed Cookie** | With signature verification | Prevent tampering |

#### 3. **Cookie Attributes**

```javascript
res.cookie('name', 'value', {
  maxAge: 3600000,      // Expires in 1 hour (milliseconds)
  path: '/',            // Available on all paths
  domain: 'example.com',// Only sent to this domain
  secure: true,         // Only over HTTPS
  httpOnly: true,       // Not accessible from JavaScript
  sameSite: 'Strict'    // CSRF protection
})
```

| Attribute | Purpose | Example |
|-----------|---------|---------|
| **maxAge** | Lifespan in milliseconds | `3600000` = 1 hour |
| **path** | URL path where cookie is sent | `/api` only sends to `/api/*` |
| **domain** | Which domains can access | `example.com` and `*.example.com` |
| **secure** | HTTPS only | Prevents transmission over HTTP |
| **httpOnly** | Cannot access via JavaScript | Protects against XSS |
| **sameSite** | CSRF protection | `Strict`, `Lax`, `None` |

#### 4. **HTTP Headers**

**Server → Client** (Response):
```
Set-Cookie: sessionId=abc123; Max-Age=3600; Path=/; HttpOnly; Secure
Set-Cookie: theme=dark; Path=/
```

**Client → Server** (Request):
```
Cookie: sessionId=abc123; theme=dark
```

### Common Use Cases

| Use Case | Implementation | Attributes |
|----------|-----------------|------------|
| **User Session** | Store session ID | httpOnly, Secure, SameSite=Strict |
| **User Preferences** | Store JSON data | Persistent (30 days), httpOnly |
| **Tracking** | Store unique ID | Persistent (1 year), Path=/ |
| **Authentication Token** | Signed cookie | httpOnly, Secure, SameSite=Strict |
| **UI Theme** | Light/Dark preference | Persistent (1 year), Accessible to JS |

### Security Best Practices

| Threat | Protection | Implementation |
|--------|-----------|-----------------|
| **XSS (Cross-Site Scripting)** | Prevent JavaScript access | Use `httpOnly: true` |
| **CSRF (Cross-Site Request Forgery)** | Prevent cross-origin requests | Use `sameSite: 'Strict'` |
| **Man-in-the-Middle** | Encrypt transmission | Use `secure: true` (HTTPS only) |
| **Cookie Tampering** | Verify integrity | Use signed cookies with secret key |
| **Session Hijacking** | Invalidate old tokens | Regenerate session ID after login |

### Code Patterns

**Setting a Cookie:**
```javascript
res.cookie('userId', user.id, {
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  httpOnly: true,
  secure: true,
  sameSite: 'Strict'
})
```

**Reading a Cookie:**
```javascript
const userId = req.cookies.userId
```

**Deleting a Cookie:**
```javascript
res.clearCookie('userId')
```

**Storing Complex Data:**
```javascript
// Store as JSON
res.cookie('preferences', JSON.stringify({
  theme: 'dark',
  language: 'en',
  fontSize: 'large'
}), { maxAge: 30 * 24 * 60 * 60 * 1000 })

// Read and parse
const preferences = JSON.parse(req.cookies.preferences)
```

### Developer Tools Insights

What you observed with Developer Tools:

1. **Network Tab**
   - `Set-Cookie` appears in response headers
   - `Cookie` appears in request headers
   - Browser automatically includes cookies

2. **Application/Storage Tab**
   - View all cookies stored for domain
   - See expiration dates
   - Edit/delete cookies manually
   - HttpOnly cookies don't appear

3. **Console**
   - `document.cookie` shows accessible cookies only
   - HttpOnly cookies are hidden
   - Proves JavaScript can't access secure cookies

### Limitations

- **Size**: Each cookie limited to ~4KB
- **Number**: Browsers typically allow 180+ cookies per domain
- **Scope**: Domain and Path restricted
- **Performance**: Included in every HTTP request (overhead)
- **Privacy**: Visible in browser storage (no encryption on disk)

### Alternatives to Cookies

| Technology | Use Case | Pros | Cons |
|------------|----------|------|------|
| **Local Storage** | Client-side data | Larger capacity (5-10MB) | Vulnerable to XSS |
| **Session Storage** | Temporary data | Per-tab isolation | Lost on tab close |
| **IndexedDB** | Large datasets | Very large capacity | Complex API |
| **Server Sessions** | Secure state | Server-controlled | Requires database |

### Real-World Examples

1. **Google/Facebook Login**
   - Signed session cookie with long expiration
   - HttpOnly for security
   - Tracks user identity across requests

2. **Shopping Cart**
   - JSON cookie with product IDs
   - Accessible to JavaScript for instant UI updates
   - Syncs with server on checkout

3. **Analytics**
   - Persistent cookie with unique visitor ID
   - Tracks user behavior across visits
   - Long expiration (1+ years)

4. **CSRF Token**
   - Hidden form field or header
   - Verifies request origin
   - Prevents unauthorized actions

## Useful Resources

- [Express Cookie Documentation](https://expressjs.com/en/api/res.html#res.cookie)
- [cookie-parser NPM Package](https://www.npmjs.com/package/cookie-parser)
- [MDN: HTTP Cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)
- [MDN: Set-Cookie Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie)
- [MDN: Cookie Header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cookie)
- [OWASP: Cookie Security](https://owasp.org/www-community/controls/Cookie_Security)
- [SameSite Cookie Explained](https://web.dev/samesite-cookies-explained/)


