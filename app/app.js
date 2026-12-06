
let foods = [];
let cart = [];
let orders = [];
let customers = [];
let bookings = [];

// API
async function loadFoods() {
    try {
        let response = await fetch("https://dummyjson.com/recipes");
        let data = await response.json();

        foods = data.recipes.slice(0, 12).map((food, i) => ({
            id: food.id,
            name: food.name,
            image: food.image,
            category: ["Breakfast", "Lunch", "Dinner", "Dessert"][i % 4],
            price: 1000 + i * 200
        }));

        displayFoods(foods);
        updateDashboard();

    } catch (error) {
        document.getElementById("foodList").innerHTML =
            "<p>API connection failed!</p>";
    }
}

// Display Food
function displayFoods(items) {
    let output = "";

    items.forEach(food => {
        output += `
        <div class="col-md-4">
            <div class="food-card">
                <img src="${food.image}">

                <div class="food-info">
                    <h5>${food.name}</h5>
                    <p>${food.category}</p>
                    <p class="food-price">Rs. ${food.price}</p>

                    <button class="btn btn-warning w-100"
                        onclick="addCart(${food.id})">
                        Add to Cart
                    </button>
                    
                </div>
            </div>
        </div>`;
    });

    document.getElementById("foodList").innerHTML =
        output || "<p>No food found!</p>";
}

// Search
document.getElementById("search").addEventListener("input", filterFoods);
document.getElementById("category").addEventListener("change", filterFoods);

function filterFoods() {
    let search = document.getElementById("search").value.toLowerCase();
    let category = document.getElementById("category").value;

    let result = foods.filter(food =>
        food.name.toLowerCase().includes(search) &&
        (category === "all" || food.category === category)
    );

    displayFoods(result);
}

// Add Cart
function addCart(id) {
    let food = foods.find(f => f.id === id);
    let item = cart.find(f => f.id === id);

    if (item) {
        item.qty++;
    } else {
        cart.push({...food, qty: 1});
    }

    displayCart();
}

// Display Cart
function displayCart() {
    let output = "";
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;

        output += `
        <div class="d-flex justify-content-between border-bottom py-2">
            <span>${item.name} x ${item.qty}</span>
            <span>Rs. ${item.price * item.qty}</span>
            <button class="btn btn-danger btn-sm"
                onclick="removeCart(${item.id})">X</button>
        </div>`;
    });

    document.getElementById("cartItems").innerHTML =
        output || "Cart is empty";

    document.getElementById("total").innerText = total;
}

// Remove Cart
function removeCart(id) {
    cart = cart.filter(item => item.id !== id);
    displayCart();
}

// Checkout
function checkout() {
    let name = document.getElementById("orderCustomer").value;

    if (cart.length === 0 || !name.trim()) {
        alert("Enter customer name and add food!");
        return;
    }

    let total = cart.reduce((sum, item) =>
        sum + item.price * item.qty, 0);

    let order = {
        id: Date.now(),
        customer: name,
        items: [...cart],
        total: total,
        status: "Pending"
    };

    orders.push(order);

    cart = [];
    document.getElementById("orderCustomer").value = "";

    displayCart();
    displayOrders();
    updateDashboard();
    showReceipt(order);

    alert("Order placed successfully!");
}

// Order Management
function displayOrders() {
    let output = "";

    orders.forEach(order => {
        output += `
        <tr>
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.items.length}</td>
            <td>Rs. ${order.total}</td>
            <td>${order.status}</td>
            <td>
                <button class="btn btn-success btn-sm"
                    onclick="completeOrder(${order.id})">
                    Complete
                </button>
            </td>
        </tr>`;
    });

    document.getElementById("orderTable").innerHTML = output;
}

// Complete Order
function completeOrder(id) {
    let order = orders.find(o => o.id === id);

    if (order && order.status === "Pending") {
        order.status = "Completed";
        displayOrders();
    }
}

// Customer Management
function addCustomer() {
    let name = document.getElementById("customerName").value;
    let phone = document.getElementById("customerPhone").value;

    if (!name.trim() || !phone.trim()) {
        alert("Enter customer details!");
        return;
    }

    customers.push({name, phone});

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";

    displayCustomers();
}

function displayCustomers() {
    let output = "";

    customers.forEach((c, i) => {
        output += `
        <tr>
            <td>${c.name}</td>
            <td>${c.phone}</td>
            <td>
                <button class="btn btn-danger btn-sm"
                    onclick="deleteCustomer(${i})">Delete</button>
            </td>
        </tr>`;
    });

    document.getElementById("customerTable").innerHTML = output;
}

function deleteCustomer(i) {
    customers.splice(i, 1);
    displayCustomers();
}

// Table Booking
function bookTable() {
    let name = document.getElementById("bookName").value;
    let date = document.getElementById("bookDate").value;
    let guests = Number(document.getElementById("bookGuests").value);

    if (!name.trim() || !date || guests < 1) {
        alert("Enter booking details correctly!");
        return;
    }

    bookings.push({name, date, guests});

    document.getElementById("bookName").value = "";
    document.getElementById("bookDate").value = "";
    document.getElementById("bookGuests").value = "";

    displayBookings();
    alert("Table booked successfully!");
}

function displayBookings() {
    let output = "";

    bookings.forEach((b, i) => {
        output += `
        <div class="alert alert-warning">
            ${b.name} | ${b.date} | Guests: ${b.guests}
            <button class="btn btn-sm btn-danger"
                onclick="deleteBooking(${i})">Cancel</button>
        </div>`;
    });

    document.getElementById("bookingList").innerHTML = output;
}

function deleteBooking(i) {
    bookings.splice(i, 1);
    displayBookings();
}

// Receipt
function showReceipt(order) {
    let output = `
        <div class="border rounded bg-white p-4">
            <h3>🍽 FOOD PALACE</h3>
            <hr>
            <p>Order ID: ${order.id}</p>
            <p>Customer: ${order.customer}</p>
            <hr>`;

    order.items.forEach(item => {
        output += `
        <p>${item.name} x ${item.qty}
        - Rs. ${item.price * item.qty}</p>`;
    });

    output += `
            <hr>
            <h4>Total: Rs. ${order.total}</h4>
            <button class="btn btn-dark"
                onclick="window.print()">Print Receipt</button>
        </div>`;

    document.getElementById("receiptDetails").innerHTML = output;
}

// Dashboard
function updateDashboard() {
    document.getElementById("foodCount").innerText = foods.length;
    document.getElementById("orderCount").innerText = orders.length;

    let sales = orders.reduce((sum, order) =>
        sum + order.total, 0);

    document.getElementById("sales").innerText =
        "Rs. " + sales;
}

function addNewFood() {

    let name = document.getElementById("newFoodName").value;
    let price = Number(document.getElementById("newFoodPrice").value);
    let image = document.getElementById("newFoodImage").value;
    let category = document.getElementById("newFoodCategory").value;

    if (!name || price <= 0 || !image || !category) {
        alert("Please fill all details!");
        return;
    }

    let newFood = {
        id: Date.now(),
        name: name,
        price: price,
        image: image,
        category: category
    };

    foods.push(newFood);

    displayFoods(foods);
    updateDashboard();

    alert("Food Added Successfully!");

    document.getElementById("newFoodName").value = "";
    document.getElementById("newFoodPrice").value = "";
    document.getElementById("newFoodImage").value = "";
    document.getElementById("newFoodCategory").value = "";
}

// Start
loadFoods();
displayCart();
displayOrders();
displayCustomers();
