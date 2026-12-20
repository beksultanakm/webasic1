const http = require('http');
const { route } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = Number(process.env.PORT) || 3000;


function logRequest(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(
      `[${new Date(startedAt).toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`,
    );
  });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);

  try {
    await route(req, res);
  } catch (err) {

    if (err instanceof HttpError) {
      return sendError(res, err.status, err.message, err.details);
    }


    console.error(err);
    if (res.headersSent) {
      res.end();
    } else {
      sendError(res, 500, 'Internal server error');
    }
  }
});

server.on('error', (err) => {
  console.error(`Server error: ${err.message}`);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
