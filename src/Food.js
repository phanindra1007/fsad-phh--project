import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Food.css";

function Food() {

  const [foods, setFoods] = useState([]);
  const [cart, setCart] = useState([]);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    loadFoods();
  }, []);

  const loadFoods = () => {
    axios.get("http://localhost:8081/foods")
      .then(res => setFoods(res.data))
      .catch(() => alert("Backend not running"));
  };

  // ================= ADD FOOD =================
  const addFood = () => {

    if (!name || !price || !category) {
      alert("Enter all fields");
      return;
    }

    axios.post("http://localhost:8081/foods", {
      name,
      price,
      category
    }).then(() => {
      setName("");
      setPrice("");
      setCategory("");
      loadFoods();
    });
  };

  // ================= DELETE MENU =================
  const deleteFood = (id) => {

    if (!window.confirm("Delete this item?")) return;

    axios.delete(`http://localhost:8081/foods/${id}`)
      .then(() => loadFoods())
      .catch(() =>
        alert("❌ Cannot delete (used in orders)")
      );
  };

  // ================= ADD TO CART =================
  const addToCart = (food) => {

    const exists = cart.find(item => item.id === food.id);

    if (exists) {
      setCart(cart.map(item =>
        item.id === food.id
          ? { ...item, qty: item.qty + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...food, qty: 1 }]);
    }
  };

  // ================= TOTAL =================
  const total = cart.reduce(
    (sum, item) => sum + item.qty * item.price,
    0
  );

  // ================= PRINT =================
  const printBill = () => {

    const content =
      document.getElementById("bill").innerHTML;

    const win = window.open("", "", "width=350,height=600");

    win.document.write(`
      <html>
        <head>
          <title>Receipt</title>
          <style>
            body { font-family: monospace; padding: 15px; }
            h2 { text-align:center; }
            table { width:100%; border-collapse: collapse; }
            th, td { padding: 6px; border-bottom: 1px dashed #000; }
            .total { font-size: 18px; font-weight: bold; text-align:right; }
            .center { text-align:center; }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);

    win.document.close();
    win.print();
  };

  // ================= PLACE ORDER =================
  const placeOrder = () => {

    if (cart.length === 0) {
      alert("Cart empty");
      return;
    }

    const order = {
      totalAmount: total,
      items: cart.map(item => ({
        quantity: item.qty,
        price: item.price,
        food: { id: item.id }
      }))
    };

    axios.post("http://localhost:8081/orders", order)
      .then(() => {

        alert("✅ Order Placed");

        printBill();

        setCart([]);
      })
      .catch(() => alert("❌ Order failed"));
  };

  // ================= UI =================
  return (
    <div className="container">

      {/* LEFT PANEL */}
      <div className="left">

        <h2>🍔 Add Food</h2>

        <input
          placeholder="Food Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <input
          placeholder="Price"
          value={price}
          onChange={e => setPrice(e.target.value)}
        />

        <input
          placeholder="Category"
          value={category}
          onChange={e => setCategory(e.target.value)}
        />

        <button onClick={addFood}>➕ Add Food</button>

        <h2>📋 Menu</h2>

        {foods.map(food => (
          <div key={food.id} className="food-card">

            <div>
              <b>{food.name}</b>
              <p>{food.category}</p>
            </div>

            <span>₹{food.price}</span>

            <button onClick={() => addToCart(food)}>
              Add
            </button>

            <button
              className="delete-btn"
              onClick={() => deleteFood(food.id)}
            >
              Delete
            </button>

          </div>
        ))}

      </div>

      {/* RIGHT PANEL */}
      <div className="right">

        {/* BILL */}
        <div id="bill" className="bill">

          <h2>🍽️ My Restaurant</h2>
          <p className="center">
            POS Receipt<br/>
            {new Date().toLocaleString()}
          </p>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
              </tr>
            </thead>

            <tbody>
              {cart.map(item => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.qty}</td>
                  <td>₹{item.qty * item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <hr />

          <p className="total">
            TOTAL: ₹{total}
          </p>

          <p className="center">
            Thank You ❤️<br/>
            Visit Again
          </p>

        </div>

        {cart.length > 0 && (
          <button
            className="place-btn"
            onClick={placeOrder}
          >
            Place Order & Print
          </button>
        )}

      </div>
    </div>
  );
}

export default Food;
