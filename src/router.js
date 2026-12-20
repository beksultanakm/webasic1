const handlers = require('./handlers');
const { sendError } = require('./utils');


const routes = [
  {
    path: '/',
    methods: { GET: handlers.getInfo },
  },
  {
    path: '/api/expenses',
    methods: { GET: handlers.listExpenses, POST: handlers.createExpense },
  },
  {
    path: '/api/expenses/:id',
    methods: {
      GET: handlers.getExpense,
      PUT: handlers.replaceExpense,
      PATCH: handlers.updateExpense,
      DELETE: handlers.deleteExpense,
    },
  },
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {

  const url = new URL(req.url, 'http://localhost');

  for (const { path, methods } of routes) {
    const params = matchPath(path, url.pathname);
    if (!params) {
      continue;
    }

    const handler = methods[req.method];
    if (!handler) {
      const allowed = Object.keys(methods).join(', ');
      return sendError(res, 405, `Method ${req.method} is not allowed for ${url.pathname}`, undefined, {
        Allow: allowed,
      });
    }

    return handler(req, res, { params, query: url.searchParams });
  }

  sendError(res, 404, `Route ${url.pathname} not found`);
}

module.exports = { route };
