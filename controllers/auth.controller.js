exports.login = (req, res) => {
    const { username, password } = req.body;

    if (username === "admin" && password === "123456") {
        req.session.user = username;
        return res.json({ message: "Login success" });
    }

    return res.status(401).json({ message: "Invalid credentials" });
};

exports.logout = (req, res) => {
    req.session.destroy();
    res.json({ message: "Logout success" });
};