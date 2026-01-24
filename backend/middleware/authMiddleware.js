const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const authHeader  = req.headers.authorization;
  if (!authHeader ) return res.status(401).json({ msg: "No Token " });

  const token = authHeader.split(" ")[1]; // Bearer <token>

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ msg: "Invalid Token " });
  }
};
