import { useState, useEffect } from "react";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const API_URL = "http://<EC2_PUBLIC_IP>:8000";

  useEffect(() => {
    fetch(`${API_URL}/todos`)
      .then(res => res.json())
      .then(data => setTodos(data));
  }, []);

  const addTodo = async () => {
    await fetch(`${API_URL}/todos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title })
    });

    window.location.reload();
  };

  const deleteTodo = async (id) => {
    await fetch(`${API_URL}/todos/${id}`, {
      method: "DELETE"
    });

    window.location.reload();
  };
  
  return (
    <div style={{ padding: "50px" }}>
      <h1>Welcome to Todo App</h1>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <button onClick={addTodo}>
        Add
      </button>

      <ul>
        {todos.map(todo => (
          <li key={todo.id}>
            {todo.title}

            <button
              onClick={() => deleteTodo(todo.id)}
            >
              Delete
            </button>

          </li>
	))}
      </ul>

    </div>
  );
}

export default App;
