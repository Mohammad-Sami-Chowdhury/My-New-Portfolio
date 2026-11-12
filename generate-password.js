const bcrypt = require("bcryptjs");

const password = "a11223344B@#";

bcrypt.hash(password, 12).then((hash) => {
  console.log("BASE64:", Buffer.from(hash).toString("base64"));
  console.log("Original hash length:", hash.length);
});