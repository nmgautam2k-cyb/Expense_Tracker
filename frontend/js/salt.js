import bcrypt from "bcryptjs";

const password= "Gautamm1111"
const salt= await bcrypt.genSalt(10);
const hashPass= await bcrypt.hash(password,salt);

console.log(hashPass);
