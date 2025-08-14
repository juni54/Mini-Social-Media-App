



import Todo from "../models/Todo.js";

export const createTodo = async (req, res) => {
  const { Do } = req.body;

  try {
    const existing = await Todo.findOne({ Do });
    if (existing) {
      return res.status(409).json({ message: "ToDo already exists" });
    }

    const todo = await Todo.create({ Do });
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};


export const getTodos = async (req, res) => {
  try {

    
    const { Do } = req.query; // ✅ Get "Do" from query string

    let todos;

    if (Do) {
      todos = await Todo.find({ Do }); // ✅ Filter by Do
    } else {
      todos = await Todo.find(); // ✅ Get all todos
    }

    res.status(200).json(todos);
  } catch (err) {
    console.log('Posman sy aa rha h ye error', err.message);
    res.status(500).json({ error: "Failed to fetch todos" });
  }
};

export const deleteTodo = async (req, res) => {
  try {
    const { id } = req.params;
    await Todo.findByIdAndDelete(id);
    res.status(200).json({ message: "Todo deleted" });
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
};

export const updateTodoStatus = async (req, res) => {
  try {
    console.log("Request Body:", req.body);
    const { id } = req.params;
    const { done } = req.body;

    const updated = await Todo.findByIdAndUpdate(id, { done }, { new: true });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
};


// UPDATE TODO
export const updateTodo = async (req, res) => {
  try {
     console.log("Request Body update button sy:", req.body);
     const { id } = req.params;
    const { Do } = req.body;
     
   


    const updatedTodo = await Todo.findByIdAndUpdate(id, { Do }, { new: true });
    
    if (!updatedTodo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json(updatedTodo);
  } catch (error) {
    res.status(500).json({ message: "Error updating todo", error });
  }
};
