# MongoDB — Everything You Need (Interview Ready)

## What is MongoDB?
A **NoSQL database** that stores data as **JSON-like documents** (not tables like SQL).

## SQL vs MongoDB — One Mapping to Rule Them All
```
SQL            →  MongoDB
─────────────────────────────
Database       →  Database
Table          →  Collection
Row            →  Document
Column         →  Field
```

## CRUD — The Only 4 Operations That Exist
```js
// CREATE — insert one document
db.tasks.insertOne({ title: "Buy milk", done: false })

// READ — find documents
db.tasks.find()                          // get all
db.tasks.find({ done: false })           // get matching
db.tasks.findOne({ title: "Buy milk" })  // get first match

// UPDATE — change a document
db.tasks.updateOne(
  { title: "Buy milk" },      // filter: WHICH one
  { $set: { done: true } }    // update: WHAT to change
)

// DELETE — remove a document
db.tasks.deleteOne({ title: "Buy milk" })
```
That's it. Every MongoDB operation is one of these four.

## Document = Just a JS Object
```js
{
  _id: ObjectId("abc123"),  // auto-generated unique ID
  title: "Buy milk",
  done: false,
  tags: ["shopping", "urgent"],  // arrays allowed
  meta: { priority: 1 }          // nested objects allowed
}
```
No schema needed. Documents in same collection can have different fields.

## Connect from Node.js — The Pattern
```js
import { MongoClient } from 'mongodb';

const client = new MongoClient('mongodb://localhost:27017');
const db = client.db('todoApp');          // pick database
const tasks = db.collection('tasks');     // pick collection

// now use tasks.insertOne(), tasks.find().toArray(), etc.
```

## 5 Interview Questions You WILL Be Asked

**Q: SQL vs NoSQL?**
SQL = fixed schema, tables, relations (MySQL, Postgres)
NoSQL = flexible schema, documents, embedded data (MongoDB)

**Q: When to use MongoDB?**
When data shape varies, when you need fast reads, when nesting data makes more sense than joining tables.

**Q: What is _id?**
Auto-generated unique identifier for every document. Type: ObjectId (12-byte).

**Q: Embedding vs Referencing?**
```js
// EMBEDDING — data lives inside (fast reads, good for small related data)
{ title: "Task 1", comments: [{ text: "done" }, { text: "nice" }] }

// REFERENCING — store ID, look up separately (like SQL foreign key)
{ title: "Task 1", userId: ObjectId("abc123") }
```
Rule: Embed if data is always read together. Reference if data is shared/large.

**Q: What is an index?**
Makes queries fast. Without index = scans every document. With index = jumps directly.
```js
db.tasks.createIndex({ title: 1 })  // 1 = ascending
```

## Operators You Should Know
```js
$set    — update specific fields     { $set: { done: true } }
$push   — add to array               { $push: { tags: "new" } }
$pull   — remove from array          { $pull: { tags: "old" } }
$gt     — greater than               { age: { $gt: 18 } }
$lt     — less than                  { price: { $lt: 500 } }
$in     — match any in list          { status: { $in: ["active", "pending"] } }
```

## Terminal Cheat Sheet
```bash
brew services start mongodb/brew/mongodb-community   # start server
brew services stop mongodb/brew/mongodb-community    # stop server
mongosh                    # open shell
show dbs                   # list databases
use todoApp                # switch to database
show collections           # list collections
db.tasks.find()            # see all documents
```
