(function (root, factory) {
  'use strict';

  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TodoCore = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalizeText(raw) {
    if (typeof raw === 'string') {
      return raw.trim();
    }
    if (raw === null || raw === undefined) {
      return '';
    }
    return String(raw).trim();
  }

  function validateTodoText(raw) {
    var value = normalizeText(raw);
    return { ok: value.length > 0, value: value };
  }

  function addTodo(todos, raw, id) {
    var validation = validateTodoText(raw);
    if (!validation.ok) {
      return { ok: false, todos: todos };
    }

    return {
      ok: true,
      todos: todos.concat({
        id: id,
        text: validation.value,
        completed: false
      })
    };
  }

  function toggleTodo(todos, id) {
    return todos.map(function (todo) {
      if (todo.id !== id) {
        return todo;
      }
      return {
        id: todo.id,
        text: todo.text,
        completed: !todo.completed
      };
    });
  }

  function deleteTodo(todos, id) {
    return todos.filter(function (todo) {
      return todo.id !== id;
    });
  }

  return {
    validateTodoText: validateTodoText,
    addTodo: addTodo,
    toggleTodo: toggleTodo,
    deleteTodo: deleteTodo
  };
}));
