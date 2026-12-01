const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({
            error: { code: "UNAUTHORIZED", message: "Missing or invalid Bearer token." }
        });
    }

    try {
        const token = header.split(" ")[1];
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        return res.status(401).json({
            error: { code: "INVALID_TOKEN", message: "Token is expired or tampered." }
        });
    }
}

module.exports = { verifyToken };