let students = require("../data/students");

let idCounter = 1;

// VALIDATE
const validate = (student) => {
    if (!student.name || student.name.length < 2) {
        return "Name >= 2 chars";
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(student.email)) {
        return "Invalid email";
    }

    if (students.find(s => s.email === student.email && !s.isDeleted)) {
        return "Email already exists";
    }

    if (student.age < 16 || student.age > 60) {
        return "Invalid age";
    }

    return null;
};

// CREATE
exports.create = (req, res) => {
    const error = validate(req.body);
    if (error) return res.status(400).json({ message: error });

    const newStudent = {
        id: idCounter++,
        ...req.body,
        isDeleted: false
    };

    students.push(newStudent);
    res.json(newStudent);
};

// GET ALL (filter + sort + pagination)
exports.getAll = (req, res) => {
    let { name, class: cls, sort, page = 1, limit = 10 } = req.query;

    let result = students.filter(s => !s.isDeleted);

    // FILTER
   if (name) {
    const keyword = name.trim().toLowerCase();

    result = result.filter(s =>
        s.name.toLowerCase().includes(keyword)
    );
}

    if (cls) {
        result = result.filter(s => s.class === cls);
    }

    // SORT
    if (sort === "age_desc") {
        result.sort((a, b) => b.age - a.age);
    }

    // PAGINATION
    const pageNum = parseInt(page) || 1;
const limitNum = parseInt(limit) || 10;

const start = (pageNum - 1) * limitNum;
const data = result.slice(start, start + limitNum);

    res.json({
        page: pageNum,
        limit: limitNum,
        total: result.length,
        data
    });
};

// GET BY ID
exports.getById = (req, res) => {
    const student = students.find(s => s.id == req.params.id && !s.isDeleted);
    if (!student) return res.status(404).json({ message: "Not found" });

    res.json(student);
};

// UPDATE
exports.update = (req, res) => {
    const student = students.find(s => s.id == req.params.id && !s.isDeleted);
    if (!student) return res.status(404).json({ message: "Not found" });

    Object.assign(student, req.body);
    res.json(student);
};

// DELETE (soft)
exports.remove = (req, res) => {
    const student = students.find(s => s.id == req.params.id && !s.isDeleted);
    if (!student) return res.status(404).json({ message: "Not found" });

    student.isDeleted = true;
    res.json({ message: "Deleted" });
};

// STATS
exports.stats = (req, res) => {
    const total = students.length;
    const active = students.filter(s => !s.isDeleted);
    const deleted = total - active.length;

    const avg =
        active.reduce((sum, s) => sum + s.age, 0) / (active.length || 1);

    res.json({
        total,
        active: active.length,
        deleted,
        averageAge: avg
    });
};

// STATS BY CLASS
exports.statsByClass = (req, res) => {
    const result = {};

    students.filter(s => !s.isDeleted).forEach(s => {
        result[s.class] = (result[s.class] || 0) + 1;
    });

    const output = Object.keys(result).map(cls => ({
        class: cls,
        count: result[cls]
    }));

    res.json(output);
};