const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

// GraphQL Schema
const schema = buildSchema(`
  type Task {
    id: ID!
    title: String!
    description: String
  }

  type Query {
    getTasks: [Task]
    getTask(id: ID!): Task
  }

  type Mutation {
    addTask(title: String!, description: String): Task
    updateTask(id: ID!, title: String, description: String): Task
    deleteTask(id: ID!): String
  }
`);

// In-memory data
let tasks = [];
let idCounter = 1;

// Resolvers
const root = {
  getTasks: () => tasks,
  getTask: ({ id }) => tasks.find((task) => task.id == id),
  addTask: ({ title, description }) => {
    const task = { id: idCounter++, title, description };
    tasks.push(task);
    return task;
  },
  updateTask: ({ id, title, description }) => {
    const task = tasks.find((t) => t.id == id);
    if (!task) throw new Error("Task not found");
    if (title) task.title = title;
    if (description) task.description = description;
    return task;
  },
  deleteTask: ({ id }) => {
    tasks = tasks.filter((t) => t.id != id);
    return `Task ${id} deleted`;
  },
};

// GraphQL Endpoint
app.use(
  "/graphql",
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true, // Enables GraphiQL interface
  })
);

// Start server
app.listen(4000, () => console.log("✅ Server running at http://localhost:4000/graphql"));
