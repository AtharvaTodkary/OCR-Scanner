const { spawn } = require("child_process");
const path = require("path");

module.exports = async (req, res, next) => {
  const imagePath = req.file.path;

  const pythonProcess = spawn("python", ["ocr.py", imagePath]);

  let dataString = "";

  pythonProcess.stdout.on("data", (data) => {
    dataString += data.toString();
  });

  pythonProcess.on("close", () => {
    try {
      const result = JSON.parse(dataString);
      res.json(result);
    } catch (err) {
      res.status(500).json({ success: false });
    }
  });
};
