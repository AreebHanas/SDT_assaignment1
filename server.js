const express = require('express');

const app = express();
const startPort = Number(process.env.PORT) || 3000;

app.use(express.urlencoded({ extended: true }));

let submittedName = '';

const sharedStyles = `
  :root {
    --bg-deep: #130033;
    --bg-mid: #21004f;
    --card: rgba(40, 27, 82, 0.9);
    --card-border: rgba(142, 102, 255, 0.25);
    --heading: #a55bff;
    --text: #b5b4cf;
    --input-bg: #342468;
    --btn-a: #8f2dff;
    --btn-b: #6500ff;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background:
      radial-gradient(circle at 85% 20%, #3a0a78 0%, transparent 34%),
      radial-gradient(circle at 50% 85%, #2d0760 0%, transparent 35%),
      linear-gradient(180deg, var(--bg-mid), var(--bg-deep));
    color: var(--text);
    padding: 24px;
  }

  .card {
    width: min(760px, 100%);
    min-height: 380px;
    border-radius: 34px;
    border: 1px solid var(--card-border);
    background: var(--card);
    box-shadow: 0 20px 60px rgba(10, 0, 35, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.04);
    padding: clamp(30px, 6vw, 64px);
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 22px;
    text-align: center;
    backdrop-filter: blur(1.5px);
  }

  h1 {
    margin: 0;
    color: var(--heading);
    font-size: clamp(2.3rem, 5.6vw, 4rem);
    line-height: 1.05;
    letter-spacing: 0.2px;
    font-weight: 800;
  }

  p {
    margin: 0;
    font-size: clamp(1.02rem, 2vw, 1.15rem);
  }

  form {
    width: min(560px, 100%);
    display: grid;
    gap: 18px;
    margin-top: 8px;
  }

  input {
    width: 100%;
    height: 74px;
    border-radius: 18px;
    border: 1px solid rgba(156, 115, 255, 0.2);
    background: var(--input-bg);
    color: #d8d3f3;
    font-size: 1.8rem;
    padding: 0 28px;
    outline: none;
  }

  input::placeholder {
    color: #8e8ca5;
  }

  input:focus {
    border-color: rgba(179, 139, 255, 0.7);
    box-shadow: 0 0 0 3px rgba(143, 45, 255, 0.2);
  }

  button {
    width: 100%;
    height: 74px;
    border: none;
    border-radius: 18px;
    font-size: 2rem;
    font-weight: 800;
    cursor: pointer;
    color: #fff;
    background: linear-gradient(180deg, var(--btn-a) 0%, var(--btn-b) 100%);
  }

  .back-link {
    color: #8b8bb3;
    text-decoration: none;
    font-size: clamp(1.1rem, 2vw, 1.4rem);
    font-weight: 700;
    margin-top: 8px;
  }

  .back-link:hover {
    color: #b7b7dc;
  }

  @media (max-width: 640px) {
    .card {
      min-height: 320px;
      border-radius: 24px;
      gap: 16px;
    }

    input,
    button {
      height: 60px;
      font-size: 1.25rem;
    }
  }
`;

function renderPage(title, content) {
  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${title}</title>
        <style>${sharedStyles}</style>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `;
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.get('/', (req, res) => {
  res.send(
    renderPage(
      'Welcome',
      `
        <main class="card">
          <h1>Welcome</h1>
          <p>Please enter your name to receive a greeting.</p>

          <form method="POST" action="/submit">
            <input type="text" name="name" placeholder="Enter your name" required />
            <button type="submit">Get Greeting</button>
          </form>
        </main>
      `,
    ),
  );
});

app.post('/submit', (req, res) => {
  submittedName = (req.body.name || '').trim();
  res.redirect('/greeting');
});

app.get('/greeting', (req, res) => {
  const nameToShow = escapeHtml(submittedName || 'Guest');

  res.send(
    renderPage(
      'Greeting',
      `
        <main class="card">
          <h1>Hello, ${nameToShow}!</h1>
          <a class="back-link" href="/">Go Back</a>
        </main>
      `,
    ),
  );
});

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE' && !process.env.PORT) {
      const fallbackPort = port + 1;
      console.log(`Port ${port} is in use. Trying ${fallbackPort}...`);
      startServer(fallbackPort);
      return;
    }

    throw error;
  });
}

startServer(startPort);
