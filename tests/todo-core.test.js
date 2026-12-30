'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const TodoCore = require('../todo-core.js');

test('validateTodoText rejects empty and whitespace-only input', () => {
  for (const raw of ['', '   ', '\t\n\u3000', null, undefined]) {
    const result = TodoCore.validateTodoText(raw);
    assert.equal(result.ok, false);
    assert.equal(result.value, '');
  }
});

test('validateTodoText trims surrounding whitespace only', () => {
  assert.deepEqual(TodoCore.validateTodoText('  买牛奶  '), {
    ok: true,
    value: '买牛奶'
  });
  assert.deepEqual(TodoCore.validateTodoText('😀 中文 abc 123 !@#'), {
    ok: true,
    value: '😀 中文 abc 123 !@#'
  });
});

test('addTodo appends a new item without mutating the input array', () => {
  const original = [{ id: 'todo-1', text: '买牛奶', completed: false }];
  const snapshot = JSON.parse(JSON.stringify(original));

  const result = TodoCore.addTodo(original, '  写周报  ', 'todo-2');

  assert.equal(result.ok, true);
  assert.notEqual(result.todos, original);
  assert.deepEqual(original, snapshot);
  assert.deepEqual(result.todos, [
    { id: 'todo-1', text: '买牛奶', completed: false },
    { id: 'todo-2', text: '写周报', completed: false }
  ]);
});

test('addTodo rejects blank input and returns the original array', () => {
  const original = [{ id: 'todo-1', text: '买牛奶', completed: false }];

  for (const raw of ['', '   ', '\t\n\u3000']) {
    const result = TodoCore.addTodo(original, raw, 'todo-2');
    assert.equal(result.ok, false);
    assert.equal(result.todos, original);
  }
  assert.equal(original.length, 1);
});

test('addTodo allows duplicate text as independent items', () => {
  const first = TodoCore.addTodo([], '买牛奶', 'todo-1');
  const second = TodoCore.addTodo(first.todos, '买牛奶', 'todo-2');

  assert.equal(second.ok, true);
  assert.equal(second.todos.length, 2);
  assert.notEqual(second.todos[0], second.todos[1]);
  assert.deepEqual(second.todos.map((todo) => todo.id), ['todo-1', 'todo-2']);
});

test('toggleTodo toggles only the target item and keeps order', () => {
  const original = [
    { id: 'todo-1', text: '一', completed: false },
    { id: 'todo-2', text: '二', completed: false }
  ];
  const snapshot = JSON.parse(JSON.stringify(original));

  const toggled = TodoCore.toggleTodo(original, 'todo-1');
  assert.notEqual(toggled, original);
  assert.deepEqual(original, snapshot);
  assert.deepEqual(toggled, [
    { id: 'todo-1', text: '一', completed: true },
    { id: 'todo-2', text: '二', completed: false }
  ]);

  const toggledBack = TodoCore.toggleTodo(toggled, 'todo-1');
  assert.deepEqual(toggledBack, original);
});

test('toggleTodo ignores unknown ids without changing items', () => {
  const original = [{ id: 'todo-1', text: '一', completed: false }];
  const result = TodoCore.toggleTodo(original, 'todo-999');

  assert.deepEqual(result, original);
  assert.notEqual(result, original);
});

test('deleteTodo removes only the target item and returns a new array', () => {
  const original = [
    { id: 'todo-1', text: '一', completed: false },
    { id: 'todo-2', text: '二', completed: true },
    { id: 'todo-3', text: '三', completed: false }
  ];
  const snapshot = JSON.parse(JSON.stringify(original));

  const result = TodoCore.deleteTodo(original, 'todo-2');

  assert.notEqual(result, original);
  assert.deepEqual(original, snapshot);
  assert.deepEqual(result, [
    { id: 'todo-1', text: '一', completed: false },
    { id: 'todo-3', text: '三', completed: false }
  ]);
});

test('deleteTodo on the last item returns an empty array', () => {
  const original = [{ id: 'todo-1', text: '一', completed: false }];
  assert.deepEqual(TodoCore.deleteTodo(original, 'todo-1'), []);
});

test('deleteTodo ignores unknown ids', () => {
  const original = [{ id: 'todo-1', text: '一', completed: false }];
  const result = TodoCore.deleteTodo(original, 'todo-999');

  assert.deepEqual(result, original);
  assert.notEqual(result, original);
});

test('HTML-like text is preserved verbatim as data', () => {
  const payload = '<img src=x onerror=alert(1)>';
  const result = TodoCore.addTodo([], payload, 'todo-1');

  assert.equal(result.ok, true);
  assert.equal(result.todos[0].text, payload);
});
