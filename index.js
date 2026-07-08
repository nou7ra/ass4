const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const USERS_FILE = path.join(__dirname, 'users.json');



function readUsers() {
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf-8');
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

function getNextId(users) {
  if (users.length === 0) return 1;
  return Math.max(...users.map(u => u.id)) + 1;
}



app.post('/user', (req, res) => {
  const { name, age, email } = req.body;

  if (!name || age === undefined || !email) {
    return res.status(400).json({
      message: 'name, age and email are required.'
    });
  }

  const users = readUsers();

  const emailExists = users.some(u => u.email === email);

  if (emailExists) {
    return res.status(400).json({
      message: 'Email already exists.'
    });
  }

  const newUser = {
    id: getNextId(users),
    name,
    age,
    email
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json({
    message: 'User added successfully.'
  });
});


app.patch('/user/:id', (req, res) => {
  const id = Number(req.params.id);

  const users = readUsers();
  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({
      message: 'User ID not found.'
    });
  }

  const { name, age, email } = req.body;

  let updatedField = null;

  if (name !== undefined) {
    user.name = name;
    updatedField = 'name';
  }

  if (age !== undefined) {
    user.age = age;
    updatedField = 'age';
  }

  if (email !== undefined) {
    const emailExists = users.some(
      u => u.email === email && u.id !== id
    );

    if (emailExists) {
      return res.status(400).json({
        message: 'Email already exists.'
      });
    }

    user.email = email;
    updatedField = 'email';
  }

  if (
    name === undefined &&
    age === undefined &&
    email === undefined
  ) {
    return res.status(400).json({
      message: 'No data to update.'
    });
  }

  writeUsers(users);

  res.json({
    message: `User ${updatedField} updated successfully.`
  });
});


app.delete('/user/:id', (req, res) => {
  const id = Number(req.params.id);

  const users = readUsers();

  const index = users.findIndex(u => u.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: 'User ID not found.'
    });
  }

  users.splice(index, 1);
  writeUsers(users);

  res.json({
    message: 'User deleted successfully.'
  });
});



app.delete('/user', (req, res) => {
  const id = Number(req.body.id);

  const users = readUsers();

  const index = users.findIndex(u => u.id === id);

  if (index === -1) {
    return res.status(404).json({
      message: 'User ID not found.'
    });
  }

  users.splice(index, 1);
  writeUsers(users);

  res.json({
    message: 'User deleted successfully.'
  });
});



app.get('/user/getByName', (req, res) => {
  const { name } = req.query;

  const users = readUsers();

  const user = users.find(u => u.name === name);

  if (!user) {
    return res.status(404).json({
      message: 'User name not found.'
    });
  }

  res.json(user);
});



app.get('/user/filter', (req, res) => {
  const { minAge } = req.query;

  const users = readUsers();

  const filtered = users.filter(
    u => u.age >= Number(minAge)
  );

  if (filtered.length === 0) {
    return res.json({
      message: 'No user found.'
    });
  }

  res.json(filtered);
});



app.get('/user', (req, res) => {
  const users = readUsers();

  res.json(users);
});



app.get('/user/:id', (req, res) => {
  const id = Number(req.params.id);

  const users = readUsers();

  const user = users.find(u => u.id === id);

  if (!user) {
    return res.status(404).json({
      message: 'User not found.'
    });
  }

  res.json(user);
});



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});