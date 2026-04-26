const express = require("express");
const session = require("express-session");

const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");

const logger = require("./middleware/logger.middleware");
const errorHandler = require("./middleware/error.middleware");

const app = express();

app.use(express.json());

// session
app.use(session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true
}));

// middleware logger
app.use(logger);

// routes
app.use("/", authRoutes);
app.use("/students", studentRoutes);

// error handler
app.use(errorHandler);

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});

app.get("/", (req, res) => {
    res.send(`
        <h1>API Quản Lý Sinh Viên</h1>
        <ul>
            <li><a href="/students">Danh sách sinh viên</a></li>
            <li><a href="/students/stats">Thống kê</a></li>
            <li><a href="/heavy-sync">Test Sync</a></li>
            <li><a href="/heavy-async">Test Async</a></li>
        </ul>
    `);
});

// sync
app.get("/heavy-sync", (req, res) => {
    const start = Date.now();
    while (Date.now() - start < 5000) {}

    res.json({
        status: "success",
        type: "sync",
        message: "Xử lý đồng bộ hoàn tất",
        time: "5 giây"
    });
});

// async
app.get("/heavy-async", async (req, res) => {
    await new Promise(r => setTimeout(r, 5000));

    res.json({
        status: "success",
        type: "async",
        message: "Xử lý bất đồng bộ hoàn tất",
        time: "5 giây"
    });
});