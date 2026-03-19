const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const app = express();
app.use(express.json());

// ?? Razorpay setup
const razorpay = new Razorpay({
  key_id: "YOUR_KEY_ID",
  key_secret: "YOUR_SECRET"
});

// ?? Create Order
app.post("/create-order", async (req, res) => {
  try {
    const options = {
      amount: 1000, // ?10
      currency: "INR",
    };

    const order = await razorpay.orders.create(options);
    res.json(order);

  } catch (err) {
    res.status(500).send(err);
  }
});

// ? Verify Payment (IMPORTANT)
app.post("/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const body = razorpay_order_id + "|" + razorpay_payment_id;

  const expectedSignature = crypto
    .createHmac("sha256", "YOUR_SECRET")
    .update(body.toString())
    .digest("hex");

  if (expectedSignature === razorpay_signature) {
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false });
  }
});

// ?? Dummy leaderboard (memory)
let scores = [];

app.post("/save-score", (req, res) => {
  const { name, score } = req.body;
  scores.push({ name, score });
  res.json({ success: true });
});

app.get("/leaderboard", (req, res) => {
  const sorted = scores.sort((a,b)=>b.score-a.score);
  res.json(sorted);
});

// ?? Start server
app.listen(3000, () => console.log("Server running"));