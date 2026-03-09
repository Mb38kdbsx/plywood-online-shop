// hash.js
import bcrypt from "bcrypt";

const run = async () => {
  const hash = await bcrypt.hash("Admin123", 10); // replace "Admin123" with your desired admin password
  console.log(hash);
};

run();