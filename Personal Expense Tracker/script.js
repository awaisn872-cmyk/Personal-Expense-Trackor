function signupUser() {
    let user = document.getElementById("newUser").value;
    let pass = document.getElementById("newPass").value;

    if (user === "" || pass === "") {
        alert("Enter username and password!");
        return;
    }

    localStorage.setItem("user_" + user, pass);
    alert("Account Created Successfully!");
    window.location.href = "login.html";
}

function loginUser() {
    let user = document.getElementById("loginUser").value;
    let pass = document.getElementById("loginPass").value;

    let savedPass = localStorage.getItem("user_" + user);

    if (savedPass && pass === savedPass) {
        localStorage.setItem("currentUser", user);
        alert("Login Successful!");
        window.location.href = "dashboard.html";
    } else {
        alert("Invalid Credentials!");
    }
}

function logoutUser() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

function getUserKey() {
    let user = localStorage.getItem("currentUser");
    return "expenses_" + user;
}

function goSignUp() { window.location.href = "signup.html"; }
function goAdd() { window.location.href = "add.html"; }
function goRecords() { window.location.href = "records.html"; }
function goWeekly() { window.location.href = "weekly.html"; }
function goMonthly() { window.location.href = "monthly.html"; }

function addExpense() {
    let amount = document.getElementById("amount").value;
    let category = document.getElementById("category").value;
    let date = document.getElementById("date").value;
    let desc = document.getElementById("desc").value;

    if (!amount || !date) {
        alert("Amount and Date required!");
        return;
    }

    if (Number(amount) <= 0) {
        alert("Amount will not be Negative or zero!!");
        return;
    }

    let expense = { amount, category, date, desc };
    let key = getUserKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    data.push(expense);
    localStorage.setItem(key, JSON.stringify(data));

    alert("Expense Added!");
    window.location.href = "records.html";
}


function loadRecords() {
    let tbody = document.getElementById("recordsBody");
    if (!tbody) return;

    let key = getUserKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    tbody.innerHTML = "";
    data.forEach((e, i) => {
        tbody.innerHTML += `
        <tr>
            <td>${i + 1}</td>
            <td>${e.amount}</td>
            <td>${e.category}</td>
            <td>${e.date}</td>
            <td>${e.desc}</td>
            <td>
                <button onclick="editExpense(${i})">Edit</button>
                <button onclick="deleteExpense(${i})">Delete</button>
            </td>
        </tr>`;
    });
}

if (document.getElementById("recordsBody")) loadRecords();

function deleteExpense(i) {
    let key = getUserKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    data.splice(i, 1);
    localStorage.setItem(key, JSON.stringify(data));
    loadRecords();
}

function editExpense(i) {
    localStorage.setItem("editIndex", i);
    window.location.href = "update.html";
}

if (document.getElementById("editAmount")) {
    let key = getUserKey();
    let i = localStorage.getItem("editIndex");
    let data = JSON.parse(localStorage.getItem(key)) || [];

    document.getElementById("editAmount").value = data[i].amount;
    document.getElementById("editCategory").value = data[i].category;
    document.getElementById("editDate").value = data[i].date;
    document.getElementById("editDesc").value = data[i].desc;
}

function saveUpdatedExpense() {
    let key = getUserKey();
    let i = localStorage.getItem("editIndex");
    let data = JSON.parse(localStorage.getItem(key)) || [];

    data[i] = {
        amount: document.getElementById("editAmount").value,
        category: document.getElementById("editCategory").value,
        date: document.getElementById("editDate").value,
        desc: document.getElementById("editDesc").value
    };

    localStorage.setItem(key, JSON.stringify(data));
    alert("Updated Successfully!");
    window.location.href = "records.html";
}

function loadWeekly() {
    let list = document.getElementById("weeklyList");
    let canvas = document.getElementById("weeklyChart");
    if (!list || !canvas) return;

    let key = getUserKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    list.innerHTML = "";

    // ===== LAST WEEK DATE RANGE =====
    let today = new Date();

    // start of current week (Monday)
    let startOfThisWeek = new Date(today);
    startOfThisWeek.setDate(today.getDate() - today.getDay() + 1);
    startOfThisWeek.setHours(0, 0, 0, 0);

    // start of last week
    let startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    // end of last week (Sunday 11:59:59 PM)
    let endOfLastWeek = new Date(startOfThisWeek);
    endOfLastWeek.setMilliseconds(-1);

    let categoryTotals = {};

    data.forEach(e => {
        let expenseDate = new Date(e.date);

        if (expenseDate >= startOfLastWeek && expenseDate <= endOfLastWeek) {
            categoryTotals[e.category] =
                (categoryTotals[e.category] || 0) + Number(e.amount);
        }
    });

    let labels = [];
    let values = [];

    for (let cat in categoryTotals) {
        labels.push(cat);
        values.push(categoryTotals[cat]);
        list.innerHTML += `<li>${cat} - ${categoryTotals[cat]}</li>`;
    }

    let total = values.reduce((a, b) => a + b, 0);
    list.innerHTML += `<hr><b>Total: ${total}</b>`;

    new Chart(canvas, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#ff6384", "#36a2eb", "#ffce56",
                    "#4bc0c0", "#9966ff", "#ff9f40"
                ]
            }]
        }
    });
}

// auto load
if (document.getElementById("weeklyList")) loadWeekly();



function loadMonthly() {
    let list = document.getElementById("monthlyList");
    let canvas = document.getElementById("monthlyChart");
    if (!list || !canvas) return;

    let key = getUserKey();
    let data = JSON.parse(localStorage.getItem(key)) || [];

    list.innerHTML = "";

    let month = new Date().getMonth();
    let categoryTotals = {};

    data.forEach(e => {
        if (new Date(e.date).getMonth() === month) {
            categoryTotals[e.category] =
                (categoryTotals[e.category] || 0) + Number(e.amount);
        }
    });

    let labels = [];
    let values = [];

    for (let cat in categoryTotals) {
        labels.push(cat);
        values.push(categoryTotals[cat]);
        list.innerHTML += `<li>${cat} - ${categoryTotals[cat]}</li>`;
    }

    let total = values.reduce((a, b) => a + b, 0);
    list.innerHTML += `<hr><b>Total: ${total}</b>`;

    new Chart(canvas, {
        type: "pie",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    "#ff6384", "#36a2eb", "#ffce56",
                    "#4bc0c0", "#9966ff", "#ff9f40"
                ]
            }]
        }
    });
}

if (document.getElementById("monthlyList")) loadMonthly();

document.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {

        if (document.getElementById("newUser") && document.getElementById("newPass")) {
            signupUser();
        }

        else if (document.getElementById("loginUser") && document.getElementById("loginPass")) {
            loginUser();
        }

        else if (document.getElementById("amount") && document.getElementById("date")) {
            addExpense();
        }

        else if (document.getElementById("editAmount")) {
            saveUpdatedExpense();
        }
    }
});
