"use client";

import { useEffect, useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";
import type { Todo } from "./client";

export default function Lab6Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose schemas");
  const [error, setError] = useState("");

  const run = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch {
      setError("The server or the database is not reachable.");
    }
  };
  const findAll = () => run(async () => setTodos(await client.findTodos()));
  const findCompleted = () => run(async () => setTodos(await client.findTodos(true)));
  const create = () =>
    run(async () => {
      const todo = await client.createTodo({ title });
      setTodos([...todos, todo]);
    });
  const toggle = (todo: Todo) =>
    run(async () => {
      const saved = await client.updateTodo({ ...todo, completed: !todo.completed });
      setTodos(todos.map((t) => (t._id === todo._id ? saved : t)));
    });
  const remove = (todo: Todo) =>
    run(async () => {
      await client.deleteTodo(todo._id);
      setTodos(todos.filter((t) => t._id !== todo._id));
    });

  useEffect(() => {
    client
      .findTodos()
      .then(setTodos)
      .catch(() => setError("The server or the database is not reachable."));
  }, []);

  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          id="wd-lab6-find-all"
          onClick={findAll}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-lab6-find-completed"
          onClick={findCompleted}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          Find completed
        </button>
        <input
          id="wd-lab6-todo-title"
          aria-label="New todo title"
          className="rounded border border-neutral-300 px-2 py-1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          type="button"
          id="wd-lab6-create"
          onClick={create}
          className="rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          Create
        </button>
      </div>
      {error && <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <ul className="m-0 max-w-lg list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="mb-1 flex items-center justify-between rounded border border-neutral-300 px-3 py-1"
          >
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggle(todo)}
              />
              <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            </label>
            <button
              type="button"
              onClick={() => remove(todo)}
              aria-label={`Delete ${todo.title}`}
              className="text-red-600"
            >
              <FaTrash />
            </button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
