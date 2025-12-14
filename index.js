const express= require('express');
const app = express();
const fs=require('fs');
const port = 3000;
const users=require("./MOCK_DATA.json");
//Middleware to parse JSON request body
app.use(express.json());
//Routes
//GET /users-List all users -json formet
app.get("/api/users",(req,res)=>{
  return res.json(users);
});
//GET /users-List all users -html formet
app.get("/users",(req,res)=>{
  const html=`
  <ul>
    ${users.map(user=>`<li>${user.first_name} ${user.last_name} - ${user.email}</li>`).join('')}
  </ul>
  `;
  res.send(html);
});
//GET /users/:id -Get user by ID,out,delete
app.route("/api/users/:id").get((req,res)=>{
   const userId=parseInt(req.params.id);
  const user=users.find(u=>u.id===userId);
  if(user){
    return res.json(user);
  }
  return res.status(404).json({message:"User not found"});
}).patch((req,res)=>{
  const userId=parseInt(req.params.id);
  console.log("PATCH userId:", userId);
  console.log("PATCH body:", req.body);
  
  const userIndex = users.findIndex(u => u.id === userId);
  console.log("User index:", userIndex);
  
  if(userIndex !== -1){
    const updatedUser = { ...users[userIndex], ...req.body };
    users[userIndex] = updatedUser;
    fs.writeFileSync("./MOCK_DATA.json", JSON.stringify(users, null, 2));
    return res.json(updatedUser);
  }
  return res.status(404).json({message:"User not found"});
}).delete((req,res)=>{
  const userId=parseInt(req.params.id);
  const userIndex=users.findIndex(u=>u.id===userId);
  if(userIndex!==-1){
    users.splice(userIndex,1);
    fs.writeFileSync("./MOCK_DATA.json", JSON.stringify(users, null, 2));
    return res.status(204).send();
  }
  return res.status(404).json({message:"User not found"});
});

//post /api/users -Create a new user
app.post("/api/users", (req, res) => {
  const body = req.body;
  console.log("Received body:", body);

  // new user add
  const newUser = { ...body, id: users.length + 1 };
  console.log("New user:", newUser);
  users.push(newUser);

  // JSON file e likho (synchronous, tai try/catch use kora bhalo)
  try {
    fs.writeFileSync("./MOCK_DATA.json", JSON.stringify(users, null, 2));
    return res.status(201).json({
      status: "success",
      user: newUser,
    });
  } catch (err) {
    console.error("Error writing file:", err);
    return res.status(500).json({ status: "error", message: "Failed to save user" });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});