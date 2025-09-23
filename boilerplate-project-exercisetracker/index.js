const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
app.use(cors());
app.use(express.static("public"));
app.use(express.json()); // For parsing JSON request bodies
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

//db
const mongoose = require("mongoose")
mongoose.connect(process.env.DB_URL)

const userSchema = new mongoose.Schema({
  username: String,
})

const User = mongoose.model("User", userSchema)

const exerciseSchema = new mongoose.Schema({
  user_id: { type: String, required: true },
  description: String,
  duration: Number,
  date: Date,
})

const Exercise = mongoose.model("Exercise", exerciseSchema)

//create new users
app.post("/api/users", async (req, res) => {
  const username = req.body.username;
  try {
    // Fix: Create a new User instance, not just an object
    const user = new User({
      username,
    });
    const savedUser = await user.save(); // Fix: save the User instance
    res.status(201).json(savedUser);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

// Fix: Get users from database, not undefined variable
app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find({});
    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Failed to get users" });
  }
});

app.post("/api/users/:_id/exercises", async (req, res) => {
  const id = req.params._id;
  const { description, duration, date } = req.body;

  try {
    const user = await User.findById(id)
    if (!user) {
      res.send("Cound not find user")
    } else {
      const exerciseObj = new Exercise({
        user_id: user._id,
        description,
        duration,
        date: date ? new Date(date) : new Date()
      })
      const exercise = await exerciseObj.save()
      res.json({
        _id: user._id,
        username: user.username,
        duration: exercise.duration,
        description:exercise.description,
        date: new Date(exercise.date).toDateString()
      })
    }
  } catch (error) {
    console.log(error);
    res.send("There is an error on saving this data")
  }
});

app.get("/api/users/:_id/logs", async (req, res) => {
  const { from, to, limit } = req.query;
  const id = req.params._id;
  const user = await User.findById(id)
  if (!user) {
    ressend("Cound not find user")
    return;
  }
  let dateObj = {}
  if (from) {
    dateObj["$gte"] = new Date(from)
  }
  if (to) {
    dateObj["$lte"] = new Date(to)
  }
  let filter = {
    user_id: id
  }
  if (from || to) {
    filter.date = dateObj;
  }
  const exercises = await Exercise.find(filter).limit(+limit ?? 500)

  const log = exercises.map(e => ({

    description: e.description,
    duration: e.duration,
    date: e.date.toDateString()

  }))
  res.json({
    username: user.username,
    count: exercises.length,
    _id: user._id,
    log
  })
})


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Your app is listening on port " + listener.address().port);
});