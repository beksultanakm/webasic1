const JSON_CONTENT_TYPE = 'application/json; charset=utf-8';

// An error that already knows which HTTP status it should produce.
class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function sendJson(res, status, body, headers = {}) {
  if (status === 204) {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': JSON_CONTENT_TYPE,
    'Content-Length': Buffer.byteLength(payload),
    ...headers,
  });
  res.end(payload);
}

function sendError(res, status, message, details, headers = {}) {
  const error = { status, message };
  if (details) {
    error.details = details;
  }
  sendJson(res, status, { error }, headers);
}

// Reads the request body from the stream chunk by chunk and parses it as a JSON object.
async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');

  if (raw.trim() === '') {
    throw new HttpError(400, 'Request body is required');
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON in request body');
  }

  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
  return data;
}

module.exports = { HttpError, sendJson, sendError, parseBody };
