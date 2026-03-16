const express = require("express");
const cors = require("cors");
const PORT = 5000;

const app = express();
app.use(cors());
app.use("/api", require("./routers"));

app.get("/", function (req, res) {
  res.send("Welcome to OCR Scanner API!");
});

app.listen(PORT, () => {
  console.log(`Server listening on Port ${PORT}`);
});
