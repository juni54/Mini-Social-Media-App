import express from "express";
import { 
    
               createTodo,
               getTodos,
               deleteTodo,
               updateTodoStatus,
               updateTodo


} from '../controllers/todoController.js';





const todoRoutes = express.Router();

todoRoutes.post("/", createTodo);
todoRoutes.get("/", getTodos);
todoRoutes.delete("/:id", deleteTodo);
todoRoutes.put("/status/:id", updateTodoStatus);
todoRoutes.put("/:id", updateTodo);

export default todoRoutes;
 