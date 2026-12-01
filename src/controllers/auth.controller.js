const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

exports.register = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8) {
        return res.status(400).json({
            error: { code: "VALIDATION_ERROR", message: "Name, email, and password (min 8 chars) are required." }
        });
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (db.users.some((u) => u.email === normalizedEmail)) {
        return res.status(409).json({
            error: { code: "EMAIL_EXISTS", message: "An account with this email already exists." }
        });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const newUser = {
        user_id: `usr_${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password_hash,
        role: "customer"
    };

    db.users.push(newUser);
    res.status(201).json({
        user_id: newUser.user_id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
    });
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            error: { code: "VALIDATION_ERROR", message: "Email and password are required." }
        });
    }

    const user = db.users.find((u) => u.email === email.toLowerCase().trim());
    const isValid = user ? await bcrypt.compare(password, user.password_hash) : false;

    if (!user || !isValid) {
        return res.status(401).json({
            error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." }
        });
    }

    const tokenPayload = { user_id: user.user_id, email: user.email, role: user.role };
    const access_token = jwt.sign(tokenPayload, process.env.JWT_SECRET, { expiresIn: "2h" });

    res.status(200).json({
        access_token,
        token_type: "Bearer",
        expires_in: 7200,
        user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role }
    });
};

exports.getProfile = (req, res) => {
    const user = db.users.find((u) => u.user_id === req.user.user_id);
    if (!user) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found." } });
    }
    res.status(200).json({
        user_id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role
    });
};