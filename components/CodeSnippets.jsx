"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { duotoneSea } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  SiTypescript,
  SiExpress,
  SiRedux,
  SiNextdotjs,
  SiMongodb,
  SiDocker,
  SiTestinglibrary,
  SiJest,
  SiGraphql,
} from "react-icons/si";
import { TbDatabase, TbSql } from "react-icons/tb";
import { DiPostgresql } from "react-icons/di";
import { FaAws, FaLeaf } from "react-icons/fa";

const tabIcons = {
  TypeScript: <SiTypescript size={22} className="inline mr-1" />,
  Express: <SiExpress size={22} className="inline mr-1" />,
  Redux: <SiRedux size={22} className="inline mr-1" />,
  "Next.js": <SiNextdotjs size={22} className="inline mr-1" />,
  DBMS: <TbDatabase size={22} className="inline mr-1" />,
  SQL: <TbSql size={22} className="inline mr-1" />,
  PostgreSQL: <DiPostgresql size={22} className="inline mr-1" />,
  Prisma: <FaLeaf size={22} className="inline mr-1" />,
  MongoDB: <SiMongodb size={22} className="inline mr-1" />,
  Mongoose: <SiMongodb size={22} className="inline mr-1" />,
  Docker: <SiDocker size={22} className="inline mr-1" />,
  AWS: <FaAws size={22} className="inline mr-1" />,
  Vitest: <SiTestinglibrary size={22} className="inline mr-1" />,
  Jest: <SiJest size={22} className="inline mr-1" />,
  GraphQL: <SiGraphql size={22} className="inline mr-1" />,
};

const tabs = [
  "TypeScript",
  "Express",
  "Redux",
  "Next.js",
  "DBMS",
  "SQL",
  "PostgreSQL",
  "Prisma",
  "MongoDB",
  "Mongoose",
  "Docker",
  "AWS",
  "Vitest",
  "Jest",
  "GraphQL",
];

const codeSnippets = {
  TypeScript: `// Imports
import { Schema, model } from 'mongoose';

// Collection name
const collection = 'Design';

// Schema
const schema = new Schema<TDesign>({
  name: { type: String, required: true },
  description: { type: String }
}, { timestamps: true });

// Model
export default model<TDesign>(collection, schema);`,

  Express: `// Import Express
const express = require('express');
const app = express();

// Middleware
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.post('/data', (req, res) => {
  res.json({ message: 'Data received', data: req.body });
});

// Start server
app.listen(3000, () => console.log('Running on 3000'));`,

  Redux: `// Import Redux
import { createStore } from 'redux';

// Reducer
const reducer = (state = { count: 0 }, action) => {
  switch (action.type) {
    case 'INCREMENT': return { count: state.count + 1 };
    case 'DECREMENT': return { count: state.count - 1 };
    default: return state;
  }
};

// Store
const store = createStore(reducer);

// Dispatch actions
store.dispatch({ type: 'INCREMENT' });
store.dispatch({ type: 'DECREMENT' });
`,

  "Next.js": `// pages/index.js
export default function Home() {
  return (
    <div>
      <h1>Welcome to Next.js</h1>
      <p>This is a sample page.</p>
    </div>
  );
}

// API route - pages/api/hello.js
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello, Next.js!' });
}`,

  DBMS: `-- Create table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert data
INSERT INTO users (name, email) VALUES
('Alice', 'alice@example.com'),
('Bob', 'bob@example.com');

-- Select all users
SELECT * FROM users;`,

  SQL: `-- Create table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL
);

-- Insert data
INSERT INTO products (name, price) VALUES
('Laptop', 999.99),
('Phone', 499.99);

-- Fetch products
SELECT * FROM products WHERE price > 500;`,

  PostgreSQL: `-- Create database
CREATE DATABASE mydb;

-- Create table
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  salary INTEGER
);

-- Insert records
INSERT INTO employees (name, department, salary)
VALUES ('John Doe', 'Engineering', 70000);

-- Query records
SELECT * FROM employees;`,

  Prisma: `// Import Prisma Client
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.create({
    data: { name: 'Alice', email: 'alice@example.com' }
  });

  const users = await prisma.user.findMany();
  console.log(users);
}

main().finally(() => prisma.$disconnect());`,

  MongoDB: `// Import MongoDB driver
const { MongoClient } = require('mongodb');

// Connection URL
const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

async function run() {
try {
  await client.connect();
  const db = client.db('test');
  const users = await db.collection('users').find().toArray();
  console.log('Users:', users);
} finally {
  await client.close();
}
}

run().catch(console.dir);`,

  Mongoose: `// Import Mongoose
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/test', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Define schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  age: Number
});

// Model
const User = mongoose.model('User', userSchema);

// Fetch users
User.find().then(users => console.log(users));`,

  Docker: `# Use Node.js image
FROM node:18

# Set working directory
WORKDIR /app

# Copy files
COPY package.json ./
COPY . .

# Install dependencies
RUN npm install

# Expose port
EXPOSE 3000

# Start application
CMD ["npm", "start"]`,

  AWS: `# Configure AWS CLI
aws configure

# List S3 buckets
aws s3 ls

# Upload file to S3
aws s3 cp myfile.txt s3://my-bucket/

# Deploy Lambda function
aws lambda create-function --function-name myLambda \
  --runtime nodejs18.x --role myRole \
  --handler index.handler --zip-file fileb://myLambda.zip`,

  Vitest: `// Import Vitest
import { describe, it, expect } from 'vitest';

describe('Math tests', () => {
  it('adds numbers correctly', () => {
    expect(2 + 2).toBe(4);
  });

  it('subtracts numbers correctly', () => {
    expect(5 - 3).toBe(2);
  });
});`,

  Jest: `// Import Jest
test('adds 1 + 2 to equal 3', () => {
  expect(1 + 2).toBe(3);
});

test('multiplies 2 * 3 to equal 6', () => {
  expect(2 * 3).toBe(6);
});

test('divides 10 / 2 to equal 5', () => {
  expect(10 / 2).toBe(5);
});`,

  GraphQL: `
// Import Apollo Server
const { ApolloServer, gql } = require('apollo-server');

// Type definitions
const typeDefs = gql
  type Query { hello: String }
;

// Resolvers
const resolvers = {
  Query: { hello: () => 'Hello, GraphQL!' }
};

// Create server
const server = new ApolloServer({ typeDefs, resolvers });

// Start server
server.listen().then(({ url }) => {
  console.log(\`Server ready at \${url}\`);
});

`,
};

export default function CodeSnippets() {
  const [activeTab, setActiveTab] = useState("TypeScript");
  const [typedIndex, setTypedIndex] = useState(0);
  const [windowWidth, setWindowWidth] = useState(1024);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setTypedIndex(0);
  }, [activeTab]);

  useEffect(() => {
    if (typedIndex < codeSnippets[activeTab].length) {
      const timeout = setTimeout(() => setTypedIndex(typedIndex + 1), 40);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        const currentIndex = tabs.indexOf(activeTab);
        const nextIndex = (currentIndex + 1) % tabs.length;
        setActiveTab(tabs[nextIndex]);
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [typedIndex, activeTab]);

  const detectLanguage = (tab) => {
    if (tab === "SQL" || tab === "PostgreSQL") return "sql";
    if (tab === "DBMS") return "bash";
    if (tab === "Prisma") return "ts";
    if (tab === "Next.js") return "tsx";
    if (tab === "TypeScript") return "ts";
    return "js";
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-2 sm:p-4 lg:p-6">
      <div className="w-full max-w-7xl">
        {/* Header Section */}
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-center border-t border-[#00FF99] py-6 sm:py-8 lg:py-10 mx-auto px-4">
          Let's Code Your{" "}
          <span className="bg-gradient-to-r from-[#00FF99] via-[#00ffd5] to-white text-transparent bg-clip-text">
            Next Level
          </span>{" "}
          Career Together
        </h2>

        {/* Description */}
        <p className="text-center text-sm sm:text-base lg:text-lg mx-auto mb-6 sm:mb-8 lg:mb-10 px-4 max-w-4xl leading-relaxed">
          Dive deep into TypeScript, Express, MongoDB, Mongoose, DBMS, SQL,
          PostgreSQL, Prisma, and more to master the technologies that are
          shaping the future. Become the expert the industry demands, because
          the sky's the limit!
        </p>

        {/* Code Editor Container */}
        <motion.div
          className="bg-[#13111c] rounded-xl sm:rounded-2xl lg:w-[80%] w-full p-3 sm:p-4 lg:p-6 shadow-xl mx-auto"
          style={{ borderWidth: "1px", borderStyle: "solid" }}
          animate={{
            borderColor: [
              "#00FF99",
              "#33FFBB",
              "#66FFAA",
              "#00FFA3",
              "#00CC77",
              "#00FF66",
              "#33CC99",
            ],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            repeatType: "loop",
            ease: "easeInOut",
          }}
        >
          <div
            className="rounded-xl sm:rounded-2xl w-full p-3 sm:p-4 lg:p-6"
            style={{
              boxShadow: `
                0 -8px 16px -6px rgba(0, 255, 153, 0.25),
                0 4px 16px 0 rgba(0, 255, 153, 0.15),
                0 8px 32px 6px rgba(0, 255, 153, 0.1)
              `,
            }}
          >
            {/* Tabs Container */}
            <div className="pb-4 sm:pb-6">
              <div className="flex gap-2 sm:gap-3 overflow-x-auto whitespace-nowrap scrollbar-thin scrollbar-thumb-[#2f3f4e] scrollbar-track-[#1f1d2b] pb-2">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    animate={{
                      borderColor:
                        activeTab === tab ? "#ffffff" : "transparent",
                      boxShadow:
                        activeTab === tab
                          ? "0px -4px 16px rgba(255, 255, 255, 0.4)"
                          : "0px 0px 0px transparent",
                    }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className={`px-3 sm:px-4 lg:px-5 py-2 sm:py-2.5 text-xs sm:text-sm lg:text-base rounded-md font-medium flex items-center gap-1 sm:gap-2 transition-all duration-200 whitespace-nowrap min-w-fit
                      ${
                        activeTab === tab
                          ? "bg-[#00ff999a] text-white"
                          : "bg-[#1f1d2b] text-gray-400 hover:text-white hover:bg-[#00FF999a]"
                      } border-2`}
                  >
                    <span className="text-base sm:text-lg lg:text-xl">
                      {tabIcons[tab]}
                    </span>
                    <span className="hidden xs:inline sm:inline">{tab}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Code Display */}
            <AnimatePresence mode="wait">
              <div className="relative">
                <SyntaxHighlighter
                  language={detectLanguage(activeTab)}
                  style={duotoneSea}
                  customStyle={{
                    padding:
                      windowWidth.innerWidth < 640
                        ? "0.75rem"
                        : windowWidth.innerWidth < 1024
                        ? "1rem"
                        : "1.25rem",
                    fontSize:
                      windowWidth.innerWidth < 640
                        ? "0.75rem"
                        : windowWidth.innerWidth < 1024
                        ? "0.875rem"
                        : "1rem",
                    lineHeight: "1.6",
                    height:
                      windowWidth.innerWidth < 640
                        ? "300px"
                        : windowWidth.innerWidth < 1024
                        ? "400px"
                        : "550px",
                    borderRadius:
                      windowWidth.innerWidth < 640 ? "0.5rem" : "1rem",
                    margin: 0,
                    overflow: "auto",
                  }}
                  key={activeTab}
                  showLineNumbers={windowWidth.innerWidth >= 1024}
                  wrapLines={true}
                  wrapLongLines={true}
                >
                  {codeSnippets[activeTab].slice(0, typedIndex)}
                </SyntaxHighlighter>
              </div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
