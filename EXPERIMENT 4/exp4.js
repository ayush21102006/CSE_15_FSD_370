const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const { buildSchema } = require('graphql');

const app = express();

const schema = buildSchema(`
  type Query {
    hello: String
    student: Student
  }

  type Student {
    id: Int
    name: String
    age: Int
  }
`);

const root = {
  hello: () => 'Hello GraphQL!',
  student: () => ({
    id: 1,
    name: 'Rahul',
    age: 21
  })
};

app.use('/graphql', graphqlHTTP({
  schema: schema,
  rootValue: root,
  graphiql: true
}));

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000/graphql');
});