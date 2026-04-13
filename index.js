import express from 'express';
import path from 'path';
import { MongoClient, ObjectId } from 'mongodb';
const app = express();
const publicPath = path.resolve('public'); // this will give the absolute path of the public folder which is in the same directory as the current module.
app.use(express.static(publicPath)); // this will serve the static files from the public folder. This means that we can access the files in the public folder using the URL http://localhost:3200/filename.ext
app.set("view engine", "ejs"); // this will set the view engine to ejs. This means that we can use ejs templates to render our views.

// mongoDB BASED CODE
const dbName = "node-project1";
const collectionName = "todo";
const url = "mongodb://localhost:27017"; // this is the URL of the MongoDB server. We are using the default port 27017 and the localhost as the host name. We can also use a different port number and a different host name if we want to connect to a remote MongoDB server.
const client = new MongoClient(url); // this will create a new MongoClient instance which we can use to connect to the MongoDB server.

const connection = async () => {
    const connect = await client.connect(); // this will connect to the MongoDB server and return a connection object which we can use to interact with the database.
    return await connect.db(dbName)
}
// middleware
app.use(express.urlencoded({ extended: false })); // this will parse the incoming request body and make it available in the req.body object. This is necessary to access the data sent in the request body when we hit the endpoint /add with POST method.
app.get('/', async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find({}).toArray(); // this will find all the documents in the todo collection and return them as an array. We will replace this with the actual data from the database later.
    console.log(result); // this will log the result to the console. We will replace this with the actual data from the database later.
    res.render("list", {result}); // this will render the list.ejs template when we hit the endpoint / with GET method.
})

app.get("/add", (req, res) => {
    res.render("add"); // this will render the add.ejs template when we hit the endpoint /add with GET method.
})

app.get("/update", (req, res) => {
    res.render("update"); // this will render the update.ejs template when we hit the endpoint /update with GET method.
})

app.post("/update", (req, res) => {
    res.redirect("/"); // this will redirect the user to the endpoint / when we hit the endpoint /update with POST method. This is just a placeholder for now, we will implement the update functionality later.
})

app.post("/add", async (req, res) => {
    const db = await connection()
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body); // this will insert a new document with the task field set to "New Task" and the status field set to "todo" in the todo collection of the node-project1 database. We will replace this with the actual data from the request body later.
    if(result) {
     res.redirect("/"); // this will redir;
    }
    else {
        res.redirect("/add"); // this will redirect the user back to the add page if there was an error while inserting the document in the database. This is just a placeholder for now, we will implement proper error handling later.
    }
    // const collectionect the user to the endpoint / when we hit the endpoint /add with POST method. This is just a placeholder for now, we will implement the add functionality later.
})

app.get("/delete/:id", async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({_id: new ObjectId(req.params.id)}); // this will delete the document with the specified id from the todo collection of the node-project1 database. We will replace this with the actual id from the request parameters later.
    if(result) {
        res.redirect("/"); // this will redirect the user to the endpoint / when we hit the endpoint /delete/:id with GET method. This is just a placeholder for now, we will implement proper error handling later.
    }
    else {
        res.redirect("/some-error"); // this will redirect the user back to the home page if there was an error while deleting the document from the database. This is just a placeholder for now, we will implement proper error handling later.
    }
})

app.get("/update/:id", async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({_id: new ObjectId(req.params.id)});
   
    if(result) {
        res.render("update", {result}); // this will render the update.ejs template when we hit the endpoint /update/:id with GET method. We will replace this with the actual data from the database later.
    } else {
        res.send("/some-error");
    }
})
app.post("/update/:id", async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = {_id: new ObjectId(req.params.id)};
    const updateDoc = {
        $set: {
            title: req.body.title,
            description: req.body.description
        }
    }
    const result = await collection.updateOne(filter, updateDoc); // this will update the document with the specified id in the todo collection of the node-project1 database. We will replace this with the actual id from the request parameters and the actual data from the request body later.
    if(result) {
        res.redirect("/"); // this will redirect the user to the endpoint / when we hit the endpoint /update/:id with POST method. This is just a placeholder for now, we will implement proper error handling later.
    }
    else {
        res.redirect("/some-error"); // this will redirect the user back to the home page if there was an error while updating the document in the database. This is just a placeholder for now, we will implement proper error handling later.
    }
})

app.post("/multiple-delete", async (req, res) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    let selected = req.body["select-task"]; // matches the checkbox name in list.ejs
    if (!selected) return res.redirect("/"); // nothing checked
    if (!Array.isArray(selected)) selected = [selected]; // single checkbox = string, wrap it
    const ids = selected.map((id) => new ObjectId(id));
    const result = await collection.deleteMany({_id: {$in: ids}});
    if(result) {
        res.redirect("/"); // this will redirect the user to the endpoint / when we successfully delete multiple documents. This is just a placeholder for now, we will implement proper error handling later.
    } else {
        res.send("/some-error"); // this will redirect the user back to the home page if there was an error while deleting the documents from the database. This is just a placeholder for now, we will implement proper error handling later.
    }

}) // this will delete multiple documents from the todo collection of the node-project1 database. We will replace this with the actual data from the request body later.

app.listen(3200, () => {
    console.log("Server is running on port 3200");
});