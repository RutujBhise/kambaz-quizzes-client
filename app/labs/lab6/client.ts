import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const LAB6_API = `${HTTP_SERVER}/lab6`;
const USERS_API = `${HTTP_SERVER}/api/users`;

export type Todo = { _id: string; title: string; completed: boolean; description?: string };
export type Person = {
  _id: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  email?: string;
};

export const fetchConnectionStatus = async () => {
  const { data } = await axios.get(`${LAB6_API}/connection`);
  return data;
};

export const findTodos = async (completed?: boolean) => {
  const query = completed === undefined ? "" : `?completed=${completed}`;
  const { data } = await axios.get(`${LAB6_API}/todos${query}`);
  return data as Todo[];
};
export const createTodo = async (todo: { title: string; completed?: boolean }) => {
  const { data } = await axios.post(`${LAB6_API}/todos`, todo);
  return data as Todo;
};
export const updateTodo = async (todo: Todo) => {
  const { data } = await axios.put(`${LAB6_API}/todos/${todo._id}`, todo);
  return data as Todo;
};
export const deleteTodo = async (todoId: string) => {
  const { data } = await axios.delete(`${LAB6_API}/todos/${todoId}`);
  return data;
};

export const findUsers = async (filter: { role?: string; name?: string } = {}) => {
  const params = new URLSearchParams();
  if (filter.role) params.set("role", filter.role);
  if (filter.name) params.set("name", filter.name);
  const query = params.toString();
  const { data } = await axios.get(query ? `${USERS_API}?${query}` : USERS_API);
  return data as Person[];
};
export const createUser = async (user: unknown) => {
  const { data } = await axios.post(USERS_API, user);
  return data as Person;
};
export const updateUser = async (user: Person) => {
  const { data } = await axios.put(`${USERS_API}/${user._id}`, user);
  return data as Person;
};
export const deleteUser = async (userId: string) => {
  const { data } = await axios.delete(`${USERS_API}/${userId}`);
  return data;
};
