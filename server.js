/*
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 4000

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));

app.use(session({
    secret: "outr-mca-department-secret",
    resave: false,
    saveUninitialized: false
}));

// JSON storage
const usersFile = path.join(__dirname, "users.json");
const noticesFile = path.join(__dirname, "notices.json");

if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, "[]");
}

// Four default notices
const defaultNotices = [
    {
        title: "MCA Department Notice",
        message: "Welcome to the Department of Master of Computer Applications, OUTR."
    },
    {
        title: "Academic Announcement",
        message: "Students are advised to attend all classes regularly."
    },
    {
        title: "Library Notice",
        message: "Students can use the central library for academic and reference materials."
    },
    {
        title: "Technical Activities",
        message: "Students are encouraged to participate in technical events, workshops and seminars."
    }
];

let notices = fs.existsSync(noticesFile)
    ? JSON.parse(fs.readFileSync(noticesFile, "utf8"))
    : [];

defaultNotices.forEach(n => {
    if (notices.length < 4 &&
        !notices.some(old => old.title === n.title)) {
        notices.push(n);
    }
});

fs.writeFileSync(noticesFile, JSON.stringify(notices, null, 2));

function readFile(file) {
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveFile(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

// Admin login
const ADMIN_EMAIL = "admin@outr.ac.in";
const ADMIN_PASSWORD = "admin123";

// CSS
const style = `
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Arial,sans-serif;background:#f5f7fa;color:#333;line-height:1.6}
a{text-decoration:none}

header{
    background:white;
    padding:15px 5%;
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:15px
}

.logo{display:flex;align-items:center;gap:15px}
.logo img{width:80px;height:80px;object-fit:contain}
.logo h2{font-size:21px;color:#123456;margin:5px}
.logo p{font-size:16px;margin:5px}

.auth{display:flex;gap:10px}
.auth a{padding:9px 18px;border-radius:4px;font-weight:bold}
.register{background:#164675;color:white}

nav{background:#164675;padding:13px;text-align:center}
nav a{color:white;margin:0 13px;font-size:14px}
nav a:hover{color:#ffdb8a}

.ticker{
    background:#c62828;
    color:white;
    padding:9px;
    overflow:hidden;
    white-space:nowrap
}

.ticker span{
    display:inline-block;
    padding-left:100%;
    animation:scroll 22s linear infinite
}

@keyframes scroll{
    to{transform:translateX(-100%)}
}

.hero{
    background-size:cover;
    background-position:center;
    background-repeat:no-repeat;
    text-align:center;
    color:white;
    padding:150px 15px;
    min-height:550px;
    display:flex;
    flex-direction:column;
    justify-content:center;
    align-items:center;
}

.hero h1{font-size:32px;margin-bottom:12px}
.hero p{font-size:17px}
.hero a{
    display:inline-block;
    background:white;
    color:#164675;
    padding:10px 22px;
    margin-top:22px;
    border-radius:4px
}

section{padding:45px 7%;text-align:center}
.heading{font-size:25px;color:#164675;margin-bottom:20px}
.about{max-width:850px;margin:auto}

.light{background:#eaf0f6}

.facultyTable{
    width:100%;
    max-width:950px;
    margin:20px auto;
    border-collapse:collapse;
    background:white;
    text-align:left
}

.facultyTable th{
    background:#164675;
    color:white
}

.facultyTable th,.facultyTable td{
    padding:12px;
    border:1px solid #ddd
}

.facultyTable tr:nth-child(even){background:#f0f4f8}

.gallery{
    display:flex;
    flex-wrap:wrap;
    justify-content:center;
    gap:15px
}

.gallery img{
    width:220px;
    height:150px;
    object-fit:cover;
    border-radius:4px;
    cursor:pointer
}

.gallery img:hover{opacity:.85}

#noticeList{
    max-width:850px;
    margin:auto;
    text-align:left
}

.notice{
    background:white;
    border:1px solid #ddd;
    border-left:4px solid #164675;
    padding:15px;
    margin:12px 0;
    border-radius:3px
}

.notice h3{color:#164675;font-size:17px}
.notice small{color:#777}

footer{
    background:#123653;
    color:white;
    text-align:center;
    padding:22px
}

#preview{
    display:none;
    position:fixed;
    inset:0;
    background:#000d;
    justify-content:center;
    align-items:center;
    z-index:10
}

#preview img{max-width:90%;max-height:85%}

.formbox{
    background:white;
    padding:28px;
    max-width:430px;
    margin:30px auto;
    border:1px solid #ddd;
    border-radius:6px
}

.formbox input,.formbox textarea{
    width:100%;
    padding:11px;
    margin:8px 0;
    border:1px solid #bbb;
    border-radius:4px
}

button{
    background:#164675;
    color:white;
    padding:11px 20px;
    border:0;
    border-radius:4px;
    cursor:pointer
}

button:hover{background:#0d3155}
.formbox button{width:100%;margin-top:10px}

.dashboard{
    max-width:850px;
    margin:30px auto;
    padding:20px;
    background:white;
    border:1px solid #ddd
}

.dashboard h2,.dashboard h3{
    color:#164675;
    margin:12px 0
}

.dashboard input,.dashboard textarea{
    width:100%;
    padding:10px;
    margin:8px 0
}

@media(max-width:700px){
    header{justify-content:center;text-align:center}
    .logo{flex-direction:column}
    nav a{display:inline-block;margin:6px}
    .hero h1{font-size:25px}
    section{padding:35px 5%}
    .facultyTable{font-size:12px}
    .facultyTable th,.facultyTable td{padding:7px}
}
</style>
`;

// Common HTML page
function page(content) {
    return `<!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>OUTR MCA Department</title>
        ${style}
    </head>
    <body>${content}</body>
    </html>`;
}

// HOME PAGE
const home = `
<div class="ticker">
    <span id="tickerText">Welcome to the MCA Department, OUTR!</span>
</div>

<header>
    <div class="logo">
        <img src="/outrlogo.jpg" alt="OUTR Logo">
        <div>
            <h2>DEPARTMENT OF MASTER OF COMPUTER APPLICATIONS</h2>
            <p>Odisha University of Technology and Research</p>
        </div>
    </div>

    <div class="auth">
        <a class="register" href="/login">Login / Register</a>
    </div>
</header>

<nav>
    <a href="#home">Home</a>
    <a href="#about">About</a>
    <a href="#faculty">Faculty</a>
    <a href="#gallery">Gallery</a>
    <a href="#notices">Notices</a>
    <a href="#contact">Contact</a>
</nav>

<div class="hero" id="home">
    <h1>Department of Master of Computer Applications</h1>
    <p>Odisha University of Technology and Research, Bhubaneswar</p>
    <a href="#about">Explore Department</a>
</div>

<section id="about">
    <h2 class="heading">About the Department</h2>
    <p class="about">
        The Department of Master of Computer Applications provides
        postgraduate education in computer applications and information
        technology. It focuses on programming, software development,
        database management, web technologies and emerging areas of computing.
        The department encourages practical learning, innovation and research.
    </p>
</section>

<section id="faculty">
    <h2 class="heading">Faculty Members</h2>

    <table class="facultyTable">
        <tr>
            <th>Sl. No.</th>
            <th>Faculty Name</th>
            <th>Designation</th>
            <th>Specialization</th>
        </tr>

        <tr>
            <td>1</td>
            <td>Dr. Jitesh Mishra</td>
            <td>Professor</td>
            <td>Web Engineering</td>
        </tr>

        <tr>
            <td>2</td>
            <td>Dr. Debasis Gountia</td>
            <td>Associate Professor</td>
            <td>Cryptography</td>
        </tr>

        <tr>
            <td>3</td>
            <td>Manjit Kumar Nayak</td>
            <td>Assistant Professor</td>
            <td>Computer Networks</td>
        </tr>

        <tr>
            <td>4</td>
            <td>Dr. Subasish Mohapatra</td>
            <td>Assistant Professor</td>
            <td>Computing Systems</td>
        </tr>
    </table>
</section>

<section id="gallery" class="light">
    <h2 class="heading">Department Gallery</h2>

    <div class="gallery">
        <img onclick="show(this)"
        src="https://findmycollege.com/_next/image?url=https%3A%2F%2Fassets.findmycollege.com%2FFMC_IMAGES%2F57015%2Fassets%2FQT-odisha_1.png&w=1920&q=75"
        alt="Workspace">

        <img onclick="show(this)"
        src="https://www.outr.ac.in/public/uploads/g7_1.png"
        alt="Campus">

        <img onclick="show(this)"
        src="https://www.outr.ac.in/public/uploads/ic-1.jpg"
        alt="Students working">

        <img onclick="show(this)"
        src="https://img.collegedunia.com/public/reviewPhotos/231066/IMG-20220524-WA0006.jpg"
        alt="Computer learning">
    </div>
</section>

<section id="notices">
    <h2 class="heading">Notice Board</h2>
    <div id="noticeList">Loading notices...</div>
</section>

<section id="contact" class="light">
    <h2 class="heading">Contact Information</h2>
    <p><b>Department:</b> Master of Computer Applications</p>
    <p><b>College:</b> Odisha University of Technology and Research</p>
    <p><b>Address:</b> Techno Campus, Ghatikia, Bhubaneswar, Odisha - 751029</p>
    <p><b>Phone:</b> 0674-2386075</p>
    <p><b>Email:</b> info@outr.ac.in</p>
</section>

<div id="preview" onclick="this.style.display='none'">
    <img id="largeImage" alt="Gallery preview">
</div>

<footer>
    <h3>Department of Master of Computer Applications</h3>
    <p>Odisha University of Technology and Research</p>
    <p>© 2026 All Rights Reserved</p>
</footer>

<script>
// Random front image on each homepage opening/reload
const images = [
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"
];

let previous = sessionStorage.getItem("lastHeroImage");
let random = Math.floor(Math.random() * images.length);

if (previous !== null) {
    while (String(random) === previous) {
        random = Math.floor(Math.random() * images.length);
    }
}

sessionStorage.setItem("lastHeroImage", random);

document.querySelector(".hero").style.backgroundImage =
    "linear-gradient(#092d50aa,#092d50aa),url('" + images[random] + "')";

// Gallery image preview
function show(img) {
    document.getElementById("largeImage").src = img.src;
    document.getElementById("preview").style.display = "flex";
}

// Load notices
async function loadNotices() {
    try {
        const response = await fetch("/notices");
        const data = await response.json();

        const list = document.getElementById("noticeList");
        list.innerHTML = "";

        if (data.length === 0) {
            list.textContent = "No notices available.";
            return;
        }

        document.getElementById("tickerText").textContent =
            data.map(n => n.title + " - " + n.message).join(" | ");

        data.forEach(n => {
            const div = document.createElement("div");
            div.className = "notice";

            const title = document.createElement("h3");
            title.textContent = n.title;

            const message = document.createElement("p");
            message.textContent = n.message;

            div.append(title, message);
            list.appendChild(div);
        });

    } catch (error) {
        document.getElementById("noticeList").textContent =
            "Unable to load notices.";
    }
}

loadNotices();
</script>
`;

// REGISTRATION PAGE
const registerPage = `
<div class="formbox">
    <h2 class="heading">Student Registration</h2>

    <form id="registerForm">
        <input name="name" placeholder="Full Name" required>
        <input name="email" type="email" placeholder="Email Address" required>
        <input name="password" type="password"
        placeholder="Password (minimum 6 characters)"
        minlength="6" required>

        <button type="submit">Register</button>
    </form>

    <p id="message"></p>
    <p>Already registered? <a href="/login">Login here</a></p>
    <p><a href="/">Back to Home</a></p>
</div>

<script>
document.getElementById("registerForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(this));

    const response = await fetch("/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });

    const result = await response.json();
    document.getElementById("message").textContent = result.message;

    if (response.ok) {
        setTimeout(() => location.href = "/login", 1200);
    }
};
</script>
`;

// LOGIN PAGE
const loginPage = `
<div class="formbox">
    <h2 class="heading">Student Login</h2>

    <form id="loginForm">
        <input name="email" type="email" placeholder="Email Address" required>
        <input name="password" type="password" placeholder="Password" required>
        <button type="submit">Login</button>
    </form>

    <p id="message"></p>
    <p>New student? <a href="/register">Register here</a></p>
    <p><a href="/">Back to Home</a></p>
</div>

<script>
document.getElementById("loginForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(this));

    const response = await fetch("/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });

    const result = await response.json();
    document.getElementById("message").textContent = result.message;

    if (response.ok) location.href = "/dashboard";
};
</script>
`;

// HOME AND AUTH ROUTES
app.get("/", (req, res) => res.send(page(home)));
app.get("/register", (req, res) => res.send(page(registerPage)));
app.get("/login", (req, res) => res.send(page(loginPage)));

// REGISTER ROUTE
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({
                message: "Please enter valid details and a password of at least 6 characters."
            });
        }

        const users = readFile(usersFile);

        if (users.some(u => u.email === email)) {
            return res.status(400).json({
                message: "Email already registered."
            });
        }

        const hash = await bcrypt.hash(password, 10);

        users.push({
            name,
            email,
            password: hash,
            role: "student"
        });

        saveFile(usersFile, users);

        res.json({
            message: "Registration successful! Please login."
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed."
        });
    }
});

// LOGIN ROUTE
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            req.session.user = {
                name: "Administrator",
                role: "admin"
            };

            return res.json({
                message: "Admin login successful."
            });
        }

        const users = readFile(usersFile);
        const user = users.find(u => u.email === email);

        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.user = {
            name: user.name,
            role: "student"
        };

        res.json({
            message: "Login successful."
        });

    } catch (error) {
        res.status(500).json({
            message: "Login error."
        });
    }
});

// DASHBOARD
app.get("/dashboard", (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const name = escapeHTML(req.session.user.name);
    const isAdmin = req.session.user.role === "admin";

    let adminSection = "";

    if (isAdmin) {
        adminSection = `
        <h3>Publish Department Notice</h3>

        <form id="noticeForm">
            <input name="title" placeholder="Notice Title" required>
            <textarea name="message" placeholder="Notice Details" required></textarea>
            <button type="submit">Publish Notice</button>
        </form>

        <p id="noticeMessage"></p>

        <script>
        document.getElementById("noticeForm").onsubmit = async function(e) {
            e.preventDefault();

            const data = Object.fromEntries(new FormData(this));

            const response = await fetch("/notices", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data)
            });

            const result = await response.json();

            document.getElementById("noticeMessage").textContent =
                result.message;

            if (response.ok) this.reset();
        };
        </script>`;
    }

    res.send(page(`
        <div class="dashboard">
            <h2>Welcome, ${name}</h2>
            <p>You are successfully logged in.</p>

            <h3>Department Dashboard</h3>

            <p>${isAdmin ? "Administrator Account" : "Student Account"}</p>

            ${adminSection}

            <br>

            <button onclick="fetch('/logout',{method:'POST'}).then(()=>location.href='/')">
                Logout
            </button>
        </div>
    `));
});

// GET NOTICES
app.get("/notices", (req, res) => {
    res.json(readFile(noticesFile));
});

// PUBLISH NOTICE - ADMIN ONLY
app.post("/notices", (req, res) => {
    if (!req.session.user || req.session.user.role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can publish notices."
        });
    }

    const { title, message } = req.body;

    if (!title || !message) {
        return res.status(400).json({
            message: "Please fill in all fields."
        });
    }

    const notices = readFile(noticesFile);

    notices.unshift({ title, message });

    saveFile(noticesFile, notices);

    res.json({
        message: "Notice published successfully."
    });
});

// LOGOUT
app.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.json({ message: "Logged out successfully." });
    });
});

// START SERVER
app.listen(PORT, () => {
    console.log("OUTR MCA Website running at http://localhost:" + PORT);
});
*/

const express = require("express");
const mysql = require("mysql2/promise");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const bcrypt = require("bcrypt");

const app = express();
const PORT = process.env.PORT || 4000;

// MySQL database connection
const DB_CONFIG = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: 4000,
    database: "department_db",
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    ssl: {
        minVersion: "TLSv1.2"
    }
};
   

const pool = mysql.createPool(DB_CONFIG);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(__dirname));


// Store login sessions in MySQL
const sessionStore = new MySQLStore({
    ...DB_CONFIG,
    createDatabaseTable: true
});

app.use(session({
    key: "outr_mca_session",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        maxAge: 2 * 60 * 60 * 1000
    }
}));

// Create database tables and initial data
async function initializeDatabase() {

    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            email VARCHAR(190) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS notices (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Create admin account
    const [admins] = await pool.execute(
        "SELECT id FROM users WHERE email = ?",
        ["admin@outr.ac.in"]
    );

    if (admins.length === 0) {

        const adminHash = await bcrypt.hash("admin123", 10);

        await pool.execute(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
            ["Administrator", "admin@outr.ac.in", adminHash]
        );
    }

    // Insert default notices
    const [noticeCount] = await pool.query(
        "SELECT COUNT(*) AS total FROM notices"
    );

    if (noticeCount[0].total === 0) {

        const defaultNotices = [
            [
                "MCA Department Notice",
                "Welcome to the Department of Master of Computer Applications, OUTR."
            ],
            [
                "Academic Announcement",
                "Students are advised to attend all classes regularly."
            ],
            [
                "Library Notice",
                "Students can use the central library for academic and reference materials."
            ],
            [
                "Technical Activities",
                "Students are encouraged to participate in technical events, workshops and seminars."
            ]
        ];

        await pool.query(
            "INSERT INTO notices (title, message) VALUES ?",
            [defaultNotices]
        );
    }

    console.log("MySQL database connected and tables are ready.");
}

// Escape user-provided text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

// CSS
const style = `
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Arial,sans-serif;background:#f5f7fa;color:#333;line-height:1.6}
a{text-decoration:none}

header{
    background:white;
    padding:15px 5%;
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:15px
}

.logo{display:flex;align-items:center;gap:15px}
.logo img{width:80px;height:80px;object-fit:contain}
.logo h2{font-size:21px;color:#123456;margin:5px}
.logo p{font-size:16px;margin:5px}

.auth{display:flex;gap:10px}
.auth a{padding:9px 18px;border-radius:4px;font-weight:bold}
.register{background:#164675;color:white}

nav{background:#164675;padding:13px;text-align:center}
nav a{color:white;margin:0 13px;font-size:14px}
nav a:hover{color:#ffdb8a}

.ticker{
    background:#c62828;
    color:white;
    padding:9px;
    overflow:hidden;
    white-space:nowrap
}

.ticker span{
    display:inline-block;
    padding-left:100%;
    animation:scroll 22s linear infinite
}

@keyframes scroll{
    to{transform:translateX(-100%)}
}

.hero{
    background-size:cover;
    background-position:center;
    text-align:center;
    color:white;
    padding:90px 15px
}

.hero h1{font-size:32px;margin-bottom:12px}
.hero p{font-size:17px}
.hero a{
    display:inline-block;
    background:white;
    color:#164675;
    padding:10px 22px;
    margin-top:22px;
    border-radius:4px
}

section{padding:45px 7%;text-align:center}
.heading{font-size:25px;color:#164675;margin-bottom:20px}
.about{max-width:850px;margin:auto}

.light{background:#eaf0f6}

.facultyTable{
    width:100%;
    max-width:950px;
    margin:20px auto;
    border-collapse:collapse;
    background:white;
    text-align:left
}

.facultyTable th{
    background:#164675;
    color:white
}

.facultyTable th,.facultyTable td{
    padding:12px;
    border:1px solid #ddd
}

.facultyTable tr:nth-child(even){background:#f0f4f8}

.gallery{
    display:flex;
    flex-wrap:wrap;
    justify-content:center;
    gap:15px
}

.gallery img{
    width:220px;
    height:150px;
    object-fit:cover;
    border-radius:4px;
    cursor:pointer
}

.gallery img:hover{opacity:.85}

#noticeList{
    max-width:850px;
    margin:auto;
    text-align:left
}

.notice{
    background:white;
    border:1px solid #ddd;
    border-left:4px solid #164675;
    padding:15px;
    margin:12px 0;
    border-radius:3px
}

.notice h3{color:#164675;font-size:17px}
.notice small{color:#777}

footer{
    background:#123653;
    color:white;
    text-align:center;
    padding:22px
}

#preview{
    display:none;
    position:fixed;
    inset:0;
    background:#000d;
    justify-content:center;
    align-items:center;
    z-index:10
}

#preview img{max-width:90%;max-height:85%}

.formbox{
    background:white;
    padding:28px;
    max-width:430px;
    margin:30px auto;
    border:1px solid #ddd;
    border-radius:6px
}

.formbox input,.formbox textarea{
    width:100%;
    padding:11px;
    margin:8px 0;
    border:1px solid #bbb;
    border-radius:4px
}

button{
    background:#164675;
    color:white;
    padding:11px 20px;
    border:0;
    border-radius:4px;
    cursor:pointer
}

button:hover{background:#0d3155}
.formbox button{width:100%;margin-top:10px}

.dashboard{
    max-width:850px;
    margin:30px auto;
    padding:20px;
    background:white;
    border:1px solid #ddd
}

.dashboard h2,.dashboard h3{
    color:#164675;
    margin:12px 0
}

.dashboard input,.dashboard textarea{
    width:100%;
    padding:10px;
    margin:8px 0
}

@media(max-width:700px){
    header{justify-content:center;text-align:center}
    .logo{flex-direction:column}
    nav a{display:inline-block;margin:6px}
    .hero h1{font-size:25px}
    section{padding:35px 5%}
    .facultyTable{font-size:12px}
    .facultyTable th,.facultyTable td{padding:7px}
}
</style>
`;

// Common HTML page
function page(content) {
    return `<!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>OUTR MCA Department</title>
        ${style}
    </head>
    <body>${content}</body>
    </html>`;
}

// HOME PAGE
const home = `
<div class="ticker">
    <span id="tickerText">Welcome to the MCA Department, OUTR!</span>
</div>

<header>
    <div class="logo">
        <img src="/outrlogo.jpg" alt="OUTR Logo">
        <div>
            <h2>DEPARTMENT OF MASTER OF COMPUTER APPLICATIONS</h2>
            <p>Odisha University of Technology and Research</p>
        </div>
    </div>

    <div class="auth">
        <a class="register" href="/login">Login / Register</a>
    </div>
</header>

<nav>
    <a href="#home">Home</a>
    <a href="#about">About</a>
    <a href="#faculty">Faculty</a>
    <a href="#gallery">Gallery</a>
    <a href="#notices">Notices</a>
    <a href="#contact">Contact</a>
</nav>

<div class="hero" id="home">
    <h1>Department of Master of Computer Applications</h1>
    <p>Odisha University of Technology and Research, Bhubaneswar</p>
    <a href="#about">Explore Department</a>
</div>

<section id="about">
    <h2 class="heading">About the Department</h2>
    <p class="about">
        The Department of Master of Computer Applications provides
        postgraduate education in computer applications and information
        technology. It focuses on programming, software development,
        database management, web technologies and emerging areas of computing.
        The department encourages practical learning, innovation and research.
    </p>
</section>

<section id="faculty">
    <h2 class="heading">Faculty Members</h2>

    <table class="facultyTable">
        <tr>
            <th>Sl. No.</th>
            <th>Faculty Name</th>
            <th>Designation</th>
            <th>Specialization</th>
        </tr>

        <tr>
            <td>1</td>
            <td>Dr. Jitesh Mishra</td>
            <td>Professor</td>
            <td>Web Engineering</td>
        </tr>

        <tr>
            <td>2</td>
            <td>Dr. Debasis Gountia</td>
            <td>Associate Professor</td>
            <td>Cryptography</td>
        </tr>

        <tr>
            <td>3</td>
            <td>Manjit Kumar Nayak</td>
            <td>Assistant Professor</td>
            <td>Computer Networks</td>
        </tr>

        <tr>
            <td>4</td>
            <td>Dr. Subasish Mohapatra</td>
            <td>Assistant Professor</td>
            <td>Computing Systems</td>
        </tr>
    </table>
</section>

<section id="gallery" class="light">
    <h2 class="heading">Department Gallery</h2>

    <div class="gallery">
        <img onclick="show(this)"
        src="https://findmycollege.com/_next/image?url=https%3A%2F%2Fassets.findmycollege.com%2FFMC_IMAGES%2F57015%2Fassets%2FQT-odisha_1.png&w=1920&q=75"
        alt="Workspace">

        <img onclick="show(this)"
        src="https://www.outr.ac.in/public/uploads/g7_1.png"
        alt="Campus">

        <img onclick="show(this)"
        src="https://www.outr.ac.in/public/uploads/ic-1.jpg"
        alt="Students working">

        <img onclick="show(this)"
        src="https://img.collegedunia.com/public/reviewPhotos/231066/IMG-20220524-WA0006.jpg"
        alt="Computer learning">
    </div>
</section>

<section id="notices">
    <h2 class="heading">Notice Board</h2>
    <div id="noticeList">Loading notices...</div>
</section>

<section id="contact" class="light">
    <h2 class="heading">Contact Information</h2>
    <p><b>Department:</b> Master of Computer Applications</p>
    <p><b>College:</b> Odisha University of Technology and Research</p>
    <p><b>Address:</b> Techno Campus, Ghatikia, Bhubaneswar, Odisha - 751029</p>
    <p><b>Phone:</b> 0674-2386075</p>
    <p><b>Email:</b> info@outr.ac.in</p>
</section>

<div id="preview" onclick="this.style.display='none'">
    <img id="largeImage" alt="Gallery preview">
</div>

<footer>
    <h3>Department of Master of Computer Applications</h3>
    <p>Odisha University of Technology and Research</p>
    <p>© 2026 All Rights Reserved</p>
</footer>

<script>
// Random front image on each homepage opening/reload
const images = [
    "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200"
];

let previous = sessionStorage.getItem("lastHeroImage");
let random = Math.floor(Math.random() * images.length);

if (previous !== null) {
    while (String(random) === previous) {
        random = Math.floor(Math.random() * images.length);
    }
}

sessionStorage.setItem("lastHeroImage", random);

document.querySelector(".hero").style.backgroundImage =
    "linear-gradient(#092d50aa,#092d50aa),url('" + images[random] + "')";

// Gallery image preview
function show(img) {
    document.getElementById("largeImage").src = img.src;
    document.getElementById("preview").style.display = "flex";
}

// Load notices from MySQL
async function loadNotices() {
    try {
        const response = await fetch("/notices");
        if (!response.ok) throw new Error("Notice request failed");

        const data = await response.json();
        const list = document.getElementById("noticeList");
        list.innerHTML = "";

        if (data.length === 0) {
            list.textContent = "No notices available.";
            return;
        }

        document.getElementById("tickerText").textContent =
            data.map(n => n.title + " - " + n.message).join(" | ");

        data.forEach(n => {
            const div = document.createElement("div");
            div.className = "notice";

            const title = document.createElement("h3");
            title.textContent = n.title;

            const message = document.createElement("p");
            message.textContent = n.message;

            div.append(title, message);
            list.appendChild(div);
        });

    } catch (error) {
        document.getElementById("noticeList").textContent =
            "Unable to load notices.";
    }
}

loadNotices();
</script>
`;

// REGISTRATION PAGE
const registerPage = `
<div class="formbox">
    <h2 class="heading">Student Registration</h2>

    <form id="registerForm">
        <input name="name" placeholder="Full Name" required>
        <input name="email" type="email" placeholder="Email Address" required>
        <input name="password" type="password"
        placeholder="Password (minimum 6 characters)"
        minlength="6" required>

        <button type="submit">Register</button>
    </form>

    <p id="message"></p>
    <p>Already registered? <a href="/login">Login here</a></p>
    <p><a href="/">Back to Home</a></p>
</div>

<script>
document.getElementById("registerForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(this));

    const response = await fetch("/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });

    const result = await response.json();
    document.getElementById("message").textContent = result.message;

    if (response.ok) {
        setTimeout(() => location.href = "/login", 1200);
    }
};
</script>
`;

// LOGIN PAGE
const loginPage = `
<div class="formbox">
    <h2 class="heading">Student Login</h2>

    <form id="loginForm">
        <input name="email" type="email" placeholder="Email Address" required>
        <input name="password" type="password" placeholder="Password" required>
        <button type="submit">Login</button>
    </form>

    <p id="message"></p>
    <p>New student? <a href="/register">Register here</a></p>
    <p><a href="/">Back to Home</a></p>
</div>

<script>
document.getElementById("loginForm").onsubmit = async function(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(this));

    const response = await fetch("/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });

    const result = await response.json();
    document.getElementById("message").textContent = result.message;

    if (response.ok) location.href = "/dashboard";
};
</script>
`;

// HOME AND AUTH ROUTES
app.get("/", (req, res) => res.send(page(home)));
app.get("/register", (req, res) => res.send(page(registerPage)));
app.get("/login", (req, res) => res.send(page(loginPage)));

// REGISTER ROUTE - SAVE USER IN MYSQL
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || password.length < 6) {
            return res.status(400).json({
                message: "Please enter valid details and a password of at least 6 characters."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        const [existingUsers] = await pool.execute(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                message: "Email already registered."
            });
        }

        const hash = await bcrypt.hash(password, 10);

        await pool.execute(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'student')",
            [cleanName, cleanEmail, hash]
        );

        res.json({
            message: "Registration successful! Please login."
        });

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({
            message: "Registration failed."
        });
    }
});

// LOGIN ROUTE - CHECK USER IN MYSQL
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter your email and password."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const [rows] = await pool.execute(
            "SELECT id, name, email, password, role FROM users WHERE email = ?",
            [cleanEmail]
        );

        const user = rows[0];

        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        res.json({
            message: user.role === "admin"
                ? "Admin login successful."
                : "Login successful."
        });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "Login error."
        });
    }
});

// DASHBOARD
app.get("/dashboard", (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }

    const name = escapeHTML(req.session.user.name);
    const isAdmin = req.session.user.role === "admin";

    let adminSection = "";

    if (isAdmin) {
        adminSection = `
        <h3>Publish Department Notice</h3>

        <form id="noticeForm">
            <input name="title" placeholder="Notice Title" required>
            <textarea name="message" placeholder="Notice Details" required></textarea>
            <button type="submit">Publish Notice</button>
        </form>

        <p id="noticeMessage"></p>

        <script>
        document.getElementById("noticeForm").onsubmit = async function(e) {
            e.preventDefault();

            const data = Object.fromEntries(new FormData(this));

            const response = await fetch("/notices", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data)
            });

            const result = await response.json();

            document.getElementById("noticeMessage").textContent =
                result.message;

            if (response.ok) this.reset();
        };
        </script>`;
    }

    res.send(page(`
        <div class="dashboard">
            <h2>Welcome, ${name}</h2>
            <p>You are successfully logged in.</p>

            <h3>Department Dashboard</h3>

            <p>${isAdmin ? "Administrator Account" : "Student Account"}</p>

            ${adminSection}

            <br>

            <button onclick="fetch('/logout',{method:'POST'}).then(()=>location.href='/')">
                Logout
            </button>
        </div>
    `));
});

// GET NOTICES FROM MYSQL
app.get("/notices", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT title, message, created_at FROM notices ORDER BY id DESC"
        );

        res.json(rows);

    } catch (error) {
        console.error("Get notices error:", error);
        res.status(500).json([]);
    }
});

// PUBLISH NOTICE - ADMIN ONLY
app.post("/notices", async (req, res) => {

    if (!req.session.user || req.session.user.role !== "admin") {
        return res.status(403).json({
            message: "Only administrators can publish notices."
        });
    }

    try {
        const { title, message } = req.body;

        if (!title || !message || !title.trim() || !message.trim()) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        await pool.execute(
            "INSERT INTO notices (title, message) VALUES (?, ?)",
            [title.trim(), message.trim()]
        );

        res.json({
            message: "Notice published successfully."
        });

    } catch (error) {
        console.error("Publish notice error:", error);
        res.status(500).json({
            message: "Unable to publish notice."
        });
    }
});

// LOGOUT
app.post("/logout", (req, res) => {

    req.session.destroy(error => {

        if (error) {
            return res.status(500).json({
                message: "Unable to logout."
            });
        }

        res.clearCookie("outr_mca_session");
        res.json({ message: "Logged out successfully." });
    });
});

// START SERVER ONLY AFTER DATABASE IS READY
async function startServer() {

    try {
        await initializeDatabase();

        app.listen(PORT, () => {
            console.log(
                "OUTR MCA Website running at http://localhost:" + PORT
            );
        });

    } catch (error) {
        console.error("Unable to start website:", error.message);
        console.log(
            "Check that MySQL is running and DB_CONFIG has the correct password."
        );

        process.exit(1);
    }
}

startServer();
