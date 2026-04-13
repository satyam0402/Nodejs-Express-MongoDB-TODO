# TODO App — Quick Notes

## How It Works (One Picture)
```
Browser  ──→  Express (index.js)  ──→  MongoDB
         ←──                      ←──
         HTML                     Data
```

---

## index.js — Line by Line

### Setup
```js
import express from 'express';           // web framework
import path from 'path';                 // builds file paths
import { MongoClient, ObjectId } from 'mongodb';   // talks to database + ObjectId for _id lookup

const app = express();                   // create server
app.use(express.static(path.resolve('public')));  // serve CSS from public/
app.set("view engine", "ejs");           // use EJS for HTML templates
app.use(express.urlencoded({ extended: false }));  // parse form data → req.body
```

### Database Connection
```js
const client = new MongoClient("mongodb://localhost:27017");

const connection = async () => {
    const connect = await client.connect();    // connect (takes time, so await)
    return connect.db("node-project1");        // pick our database
}
```

### Routes = "When someone visits X, do Y"
```js
// SHOW all tasks
app.get('/', async (req, res) => {
    const db = await connection();
    const tasks = db.collection("todo");
    const result = await tasks.find({}).toArray();   // get everything
    res.render("list", { result });                  // show list.ejs with data
})

// SHOW add form
app.get("/add", (req, res) => res.render("add"))

// SAVE new task
app.post("/add", async (req, res) => {
    const db = await connection();
    await db.collection("todo").insertOne(req.body);  // save form data
    res.redirect("/");                                 // go back to homepage
})

app.listen(3200);  // start server on port 3200
```

### Delete Route
```js
// DELETE a task by id
app.get("/delete/:id", async (req, res) => {
    const db = await connection();
    const collection = db.collection("todo");
    await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    res.redirect("/");   // go back to homepage
})
```
`:id` is a **route parameter** — the URL `/delete/abc123` means `req.params.id = "abc123"`.
`ObjectId()` converts the string id into MongoDB's id format.
In the EJS template, the delete link is:
```html
<a href="/delete/<%= result[task]._id %>">🗑️</a>
```

### Update Route (2 parts)
```js
// SHOW update form with existing data
app.get("/update/:id", async (req, res) => {
    const db = await connection();
    const result = await db.collection("todo").findOne({ _id: new ObjectId(req.params.id) });
    res.render("update", { result });   // pass task data to pre-fill the form
})

// SAVE updated task
app.post("/update/:id", async (req, res) => {
    const db = await connection();
    const filter = { _id: new ObjectId(req.params.id) };          // WHICH task
    const update = { $set: { title: req.body.title, description: req.body.description } };  // NEW values
    await db.collection("todo").updateOne(filter, update);
    res.redirect("/");
})
```
`findOne()` gets one task to pre-fill the form.
`updateOne(filter, update)` — filter = which doc, `$set` = which fields to change.

### Multiple Delete Route
```js
app.post("/multiple-delete", async (req, res) => {
    const db = await connection();
    let selected = req.body["select-task"];           // from checkboxes in form
    if (!selected) return res.redirect("/");          // nothing checked
    if (!Array.isArray(selected)) selected = [selected]; // 1 checkbox = string, wrap it
    const ids = selected.map(id => new ObjectId(id)); // convert to ObjectId
    await db.collection("todo").deleteMany({ _id: { $in: ids } });
    res.redirect("/");
})
```
`$in` = match any id in the array. `deleteMany` = delete all matches at once.
**Gotcha:** One checkbox sends a string, multiple sends an array — always wrap with `Array.isArray` check.

---

## EJS — Only 3 Tags
```
<%= value %>          print a variable
<% code %>            run JS (loops, ifs) — no output
<%- include("file") %> paste another template
```

Example:
```html
<%- include("navbar") %>
<% for(let i=0; i<result.length; i++) { %>
    <li><%= result[i].title %></li>
<% } %>
```

---

## GET vs POST
```
GET  = show me data   (clicking links, typing URLs)
POST = save my data   (submitting forms)
```

---

## All Routes Summary

| Method | Route | What it does | MongoDB operation |
|--------|-------|-------------|-------------------|
| GET | / | Show all tasks | `find({})` |
| GET | /add | Show add form | — |
| POST | /add | Save new task | `insertOne()` |
| GET | /delete/:id | Delete one task | `deleteOne()` |
| GET | /update/:id | Show update form with data | `findOne()` |
| POST | /update/:id | Save updated task | `updateOne()` |
| POST | /multiple-delete | Delete checked tasks | `deleteMany()` |

---

## MongoDB — 5 Operations Used in This App
```js
collection.insertOne(data)                              // Create one
collection.find({}).toArray()                           // Read all
collection.findOne({ _id: new ObjectId(id) })           // Read one
collection.updateOne(filter, { $set: fields })          // Update one
collection.deleteOne({ _id: new ObjectId(id) })         // Delete one
collection.deleteMany({ _id: { $in: [ids] } })         // Delete many
```

---

## Form → Database Flow
```
User types "Buy milk" → clicks Submit
  → POST /add → middleware parses body → req.body = { title: "Buy milk" }
  → insertOne(req.body) → saved in MongoDB
  → redirect("/") → homepage shows the new task
```

---

## Interview Answers (One-Liners)

| Question | Answer |
|----------|--------|
| Express? | Node.js web framework for handling routes |
| Middleware? | Function that runs before your route (e.g. parsing form data) |
| req & res? | req = what user sent, res = what you send back |
| GET vs POST? | GET = read, POST = write |
| EJS? | HTML with JavaScript — `<%= %>` prints variables |
| express.static()? | Serves CSS/images from a folder |
| async/await? | Wait for slow things (DB) to finish before continuing |
| MongoDB? | Database that stores data as JS objects |
| CRUD? | Create, Read, Update, Delete — every app does this |
| res.redirect()? | Send user to a different page |
| Route params? | `/delete/:id` → `req.params.id` gets the value from URL |
| ObjectId? | MongoDB's unique ID format — convert string with `new ObjectId(id)` |
| $set? | Update only specific fields, not the whole document |
| $in? | Match any value in an array — `{ _id: { $in: [id1, id2] } }` |
| findOne vs find? | `findOne` = one doc, `find` = all matching docs |
| deleteMany? | Delete multiple docs at once using a filter |