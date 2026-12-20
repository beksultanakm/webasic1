const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { validateExpense, pickFields } = require('./validate');
const { sendJson, sendError, parseBody } = require('./utils');

const BASE_PATH = '/api/expenses';

function notFound(res) {
  sendError(res, 404, 'Expense not found');
}

function validationFailed(res, details) {
  sendError(res, 400, 'Validation failed', details);
}

// GET /
async function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      student: 'Akmakhan Beksultan',
      group: 'SE-2530',
      variant: 9,
      resource: 'expenses',
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}`,
        `GET ${BASE_PATH}?category=<value>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

// GET /api/expenses and GET /api/expenses?category=food
async function listExpenses(req, res, { query }) {
  const expenses = await readAll();
  const category = query.get('category');

  const result =
    category === null
      ? expenses
      : expenses.filter(
          (expense) =>
            typeof expense.category === 'string' &&
            expense.category.toLowerCase() === category.toLowerCase(),
        );

  sendJson(res, 200, { count: result.length, data: result });
}

// GET /api/expenses/:id
async function getExpense(req, res, { params }) {
  const expenses = await readAll();
  const expense = expenses.find((item) => item.id === params.id);
  if (!expense) {
    return notFound(res);
  }
  sendJson(res, 200, { data: expense });
}

// POST /api/expenses
async function createExpense(req, res) {
  const body = await parseBody(req);
  const errors = validateExpense(body);
  if (errors.length > 0) {
    return validationFailed(res, errors);
  }

  const now = new Date().toISOString();
  const expense = {
    id: crypto.randomUUID(),
    ...pickFields(body),
    createdAt: now,
    updatedAt: now,
  };

  const expenses = await readAll();
  expenses.push(expense);
  await writeAll(expenses);

  sendJson(res, 201, { data: expense }, { Location: `${BASE_PATH}/${expense.id}` });
}

// PUT /api/expenses/:id: replaces the whole record, all required fields must be sent.
async function replaceExpense(req, res, { params }) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === params.id);
  if (index === -1) {
    return notFound(res);
  }

  const body = await parseBody(req);
  const errors = validateExpense(body);
  if (errors.length > 0) {
    return validationFailed(res, errors);
  }

  const existing = expenses[index];
  const expense = {
    id: existing.id,
    ...pickFields(body),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  expenses[index] = expense;
  await writeAll(expenses);
  sendJson(res, 200, { data: expense });
}

// PATCH /api/expenses/:id: changes only the fields that were sent.
async function updateExpense(req, res, { params }) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === params.id);
  if (index === -1) {
    return notFound(res);
  }

  const body = await parseBody(req);
  const errors = validateExpense(body, { partial: true });
  if (errors.length > 0) {
    return validationFailed(res, errors);
  }

  const expense = {
    ...expenses[index],
    ...pickFields(body),
    updatedAt: new Date().toISOString(),
  };

  expenses[index] = expense;
  await writeAll(expenses);
  sendJson(res, 200, { data: expense });
}

// DELETE /api/expenses/:id
async function deleteExpense(req, res, { params }) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === params.id);
  if (index === -1) {
    return notFound(res);
  }

  expenses.splice(index, 1);
  await writeAll(expenses);
  sendJson(res, 204);
}

module.exports = {
  getInfo,
  listExpenses,
  getExpense,
  createExpense,
  replaceExpense,
  updateExpense,
  deleteExpense,
};
