(function () {
  'use strict';

  var form = document.getElementById('todo-form');
  var input = document.getElementById('todo-input');
  var errorEl = document.getElementById('todo-error');
  var emptyState = document.getElementById('empty-state');
  var list = document.getElementById('todo-list');

  var todos = [];
  var nextId = 1;
  var errorFrame = 0;
  var EMPTY_ERROR_MESSAGE = '请输入待办内容';

  function findItemElement(id) {
    for (var i = 0; i < list.children.length; i += 1) {
      if (list.children[i].getAttribute('data-id') === id) {
        return list.children[i];
      }
    }
    return null;
  }

  function createTodoItem(todo, index) {
    var item = document.createElement('li');
    item.className = 'todo-item';
    item.setAttribute('data-id', todo.id);

    var label = document.createElement('label');
    label.className = 'todo-check';
    label.setAttribute('for', 'todo-checkbox-' + todo.id);

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.id = 'todo-checkbox-' + todo.id;
    checkbox.checked = todo.completed;

    var text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    label.appendChild(checkbox);
    label.appendChild(text);

    var deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'todo-delete';
    deleteButton.textContent = '删除';
    deleteButton.setAttribute('aria-label', '删除第 ' + (index + 1) + ' 项：' + todo.text);

    item.appendChild(label);
    item.appendChild(deleteButton);
    return item;
  }

  function render() {
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < todos.length; i += 1) {
      fragment.appendChild(createTodoItem(todos[i], i));
    }
    list.replaceChildren(fragment);

    var isEmpty = todos.length === 0;
    emptyState.hidden = !isEmpty;
    list.hidden = isEmpty;
  }

  function clearError() {
    if (errorFrame) {
      cancelAnimationFrame(errorFrame);
      errorFrame = 0;
    }
    errorEl.hidden = true;
    errorEl.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function showError(message) {
    if (errorFrame) {
      cancelAnimationFrame(errorFrame);
      errorFrame = 0;
    }

    var sameVisibleMessage = !errorEl.hidden && errorEl.textContent === message;

    if (sameVisibleMessage) {
      errorEl.textContent = '';
      errorFrame = requestAnimationFrame(function () {
        errorEl.textContent = message;
        errorFrame = 0;
      });
    } else {
      errorEl.hidden = false;
      errorEl.textContent = message;
    }

    input.setAttribute('aria-invalid', 'true');
    input.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var result = window.TodoCore.addTodo(todos, input.value, 'todo-' + nextId);
    if (!result.ok) {
      showError(EMPTY_ERROR_MESSAGE);
      return;
    }

    todos = result.todos;
    nextId += 1;
    input.value = '';
    clearError();
    render();
    input.focus();
  });

  input.addEventListener('input', function () {
    clearError();
  });

  list.addEventListener('change', function (event) {
    var target = event.target;
    if (!target || !target.classList || !target.classList.contains('todo-checkbox')) {
      return;
    }

    var item = target.closest('.todo-item');
    if (!item) {
      return;
    }

    var id = item.getAttribute('data-id');
    todos = window.TodoCore.toggleTodo(todos, id);
    render();

    var updatedItem = findItemElement(id);
    var checkbox = updatedItem ? updatedItem.querySelector('.todo-checkbox') : null;
    if (checkbox) {
      checkbox.focus();
    } else {
      input.focus();
    }
  });

  list.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }

    var deleteButton = target.closest('.todo-delete');
    if (!deleteButton) {
      return;
    }

    var item = deleteButton.closest('.todo-item');
    if (!item) {
      return;
    }

    var id = item.getAttribute('data-id');
    var index = -1;
    for (var i = 0; i < todos.length; i += 1) {
      if (todos[i].id === id) {
        index = i;
        break;
      }
    }

    if (index === -1) {
      return;
    }

    todos = window.TodoCore.deleteTodo(todos, id);
    render();

    if (todos.length === 0) {
      input.focus();
      return;
    }

    var targetIndex = Math.min(index, todos.length - 1);
    var nextItem = list.children[targetIndex];
    var nextButton = nextItem ? nextItem.querySelector('.todo-delete') : null;
    if (nextButton) {
      nextButton.focus();
    } else {
      input.focus();
    }
  });

  render();
}());
