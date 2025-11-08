const express = require("express");
const { ApolloServer, gql } = require("apollo-server-express");

let students = [
  { id: "1", name: "Ahmed Hassan", email: "ahmed@iti.edu", age: 22, major: "Computer Science" },
  { id: "2", name: "Fatma Ali", email: "fatma@iti.edu", age: 21, major: "Information Systems" }
];

let courses = [
  { id: "1", title: "Data Structures", code: "CS201", credits: 3, instructor: "Dr. Mohamed" },
  { id: "2", title: "Database Systems", code: "CS301", credits: 4, instructor: "Dr. Sarah" }
];

let enrollments = {
  "1": ["1", "2"], // Ahmed in both courses
  "2": ["2"] 
};


const typeDefs = gql`
  type Student {
    id: ID!
    name: String!
    email: String!
    age: Int!
    major: String
    courses: [Course!]!
  }

  type Course {
    id: ID!
    title: String!
    code: String!
    credits: Int!
    instructor: String!
    students: [Student!]!
  }

  type Query {
    getAllStudents: [Student!]!
    getStudent(id: ID!): Student
    getAllCourses: [Course!]!
    getCourse(id: ID!): Course
    searchStudentsByMajor(major: String!): [Student!]!
  }

  type Mutation {
    addStudent(name: String!, email: String!, age: Int!, major: String): Student!
    updateStudent(id: ID!, name: String, email: String, age: Int, major: String): Student
    deleteStudent(id: ID!): Boolean

    addCourse(title: String!, code: String!, credits: Int!, instructor: String!): Course!
    updateCourse(id: ID!, title: String, code: String, credits: Int, instructor: String): Course
    deleteCourse(id: ID!): Boolean
  }
`;



const resolvers = {
  Query: {
    getAllStudents: () => students,
    getStudent: (_, { id }) => students.find(s => s.id === id),
    getAllCourses: () => courses,
    getCourse: (_, { id }) => courses.find(c => c.id === id),
    searchStudentsByMajor: (_, { major }) =>
      students.filter(s => s.major.toLowerCase() === major.toLowerCase()),
  },




    Mutation: {
    addStudent: (_, { name, email, age, major }) => {
      const newStudent = {
        id: String(students.length + 1),
        name,
        email,
        age,
        major,
      };
      students.push(newStudent);
      return newStudent;
    },

    updateStudent: (_, { id, name, email, age, major }) => {
      const student = students.find(s => s.id === id);
      if (!student) return null;
      if (name) student.name = name;
      if (email) student.email = email;
      if (age) student.age = age;
      if (major) student.major = major;
      return student;
    },

    deleteStudent: (_, { id }) => {
      const index = students.findIndex(s => s.id === id);
      if (index === -1) return false;
      students.splice(index, 1);
      delete enrollments[id]; // remove their enrollments
      return true;
    },

    addCourse: (_, { title, code, credits, instructor }) => {
      const newCourse = {
        id: String(courses.length + 1),
        title,
        code,
        credits,
        instructor,
      };
      courses.push(newCourse);
      return newCourse;
    },

    updateCourse: (_, { id, title, code, credits, instructor }) => {
      const course = courses.find(c => c.id === id);
      if (!course) return null;
      if (title) course.title = title;
      if (code) course.code = code;
      if (credits) course.credits = credits;
      if (instructor) course.instructor = instructor;
      return course;
    },

    deleteCourse: (_, { id }) => {
      const index = courses.findIndex(c => c.id === id);
      if (index === -1) return false;
      courses.splice(index, 1);
      // Remove course from all enrollments
      for (let sid in enrollments) {
        enrollments[sid] = enrollments[sid].filter(cid => cid !== id);
      }
      return true;
    },
  },

    Student: {
    courses: (parent) => {
      const courseIds = enrollments[parent.id] || [];
      return courses.filter(c => courseIds.includes(c.id));
    },
  },

  Course: {
    students: (parent) => {
      const studentList = [];
      for (let sid in enrollments) {
        if (enrollments[sid].includes(parent.id)) {
          const student = students.find(s => s.id === sid);
          if (student) studentList.push(student);
        }
      }
      return studentList;
    },
  },
};


async function start() {
  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();
  server.applyMiddleware({ app, path: "/graphql" });

  app.listen(5000, () => {
    console.log("Server running at http://localhost:5000/graphql");
  });
}

start();
