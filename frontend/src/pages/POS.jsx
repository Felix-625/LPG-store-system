// ─────────────────────────────────────────────
// POS.jsx — Point of Sale page
// Left: product grid + search + filters
// Right: shopping cart + checkout
// ─────────────────────────────────────────────
import { useState, useMemo } from "react";
import { mockProducts, categories } from "../data/mockProducts";
import "./POS.css";

export default function POS() {
  // ── State ──────────────────────────────────
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [cash, setCash] = useState("");
  const [receiptData, setReceiptData] = useState(null); // snapshot for printing

  // ── Filtered products ──────────────────────
  const filteredProducts = useMemo(() => {
    return mockProducts.filter((p) => {
      const matchesCategory =
        activeCategory === "All" || p.category === activeCategory;
      const matchesSearch = p.name
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  // ── Cart helpers ───────────────────────────
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          qty: 1,
          stock: product.stock,
        },
      ];
    });
  };

  const changeQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const newQty = item.qty + delta;
          if (newQty < 1) return item;
          if (newQty > item.stock) return item;
          return { ...item, qty: newQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setCash("");
  };

  // ── Totals ─────────────────────────────────
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const cashNum = parseFloat(cash) || 0;
  const change = cashNum - subtotal;

  // ── Checkout ───────────────────────────────
  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Cart is empty.");
      return;
    }
    if (cashNum < subtotal) {
      alert("Insufficient cash received.");
      return;
    }

    const receiptNumber = "R-" + Date.now().toString().slice(-6);
    setReceiptData({
      receiptNumber,
      date: new Date().toLocaleString(),
      items: [...cart],
      total: subtotal,
      cash: cashNum,
      change: change,
    });

    alert(
      `Sale completed!\n\nReceipt #: ${receiptNumber}\nTotal: ₱${subtotal.toFixed(
        2
      )}\nCash: ₱${cashNum.toFixed(2)}\nChange: ₱${change.toFixed(2)}`
    );

    clearCart();
  };

  // ── Print ──────────────────────────────────
  const handlePrint = () => {
    if (!receiptData) {
      alert("No receipt yet. Please check out a sale first.");
      return;
    }
    window.print();
  };

  // ── Render ─────────────────────────────────
  return (
    <div className="pos-page">
      {/* ── Left panel: products ── */}
      <section className="pos-products">
        <div className="pos-topbar">
          <input
            type="text"
            className="pos-search"
            placeholder="Search LPG product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="pos-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={
                  activeCategory === cat ? "filter-btn active" : "filter-btn"
                }
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="product-grid">
          {filteredProducts.length === 0 && (
            <p className="empty-msg">No products match your search.</p>
          )}

          {filteredProducts.map((p) => {
            const outOfStock = p.stock <= 0;
            return (
              <div className="product-card" key={p.id}>
                <img src={p.image} alt={p.name} className="product-img" />
                <div className="product-info">
                  <h3>{p.name}</h3>
                  <p className="product-size">Size: {p.size}</p>
                  <p className="product-price">₱{p.price.toFixed(2)}</p>
                  <p className={outOfStock ? "stock out" : "stock"}>
                    {outOfStock ? "Out of stock" : `${p.stock} available`}
                  </p>
                </div>
                <button
                  className="add-btn"
                  disabled={outOfStock}
                  onClick={() => addToCart(p)}
                >
                  {outOfStock ? "Unavailable" : "Add to Cart"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Right panel: cart ── */}
      <aside className="pos-cart">
        <h2 className="cart-title">🛒 Cart</h2>

        {cart.length === 0 ? (
          <p className="empty-cart">No items yet.</p>
        ) : (
          <ul className="cart-list">
            {cart.map((item) => (
              <li className="cart-item" key={item.id}>
                <div className="cart-item-info">
                  <strong>{item.name}</strong>
                  <span className="cart-price">
                    ₱{item.price.toFixed(2)} each
                  </span>
                </div>
                <div className="cart-item-controls">
                  <button onClick={() => changeQty(item.id, -1)}>−</button>
                  <span className="qty">{item.qty}</span>
                  <button onClick={() => changeQty(item.id, +1)}>+</button>
                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                  >
                    ✕
                  </button>
                </div>
                <div className="cart-line-total">
                  ₱{(item.price * item.qty).toFixed(2)}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="cart-totals">
          <div className="total-row">
            <span>Subtotal</span>
            <span>₱{subtotal.toFixed(2)}</span>
          </div>
          <div className="total-row">
            <span>Total</span>
            <span className="grand-total">₱{subtotal.toFixed(2)}</span>
          </div>

          <label className="cash-label">
            Cash Received (₱)
            <input
              type="number"
              min="0"
              value={cash}
              onChange={(e) => setCash(e.target.value)}
              placeholder="0.00"
            />
          </label>

          <div className="total-row change-row">
            <span>Change</span>
            <span className={change < 0 ? "negative" : "positive"}>
              ₱{isNaN(change) ? "0.00" : change.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="cart-actions">
          <button className="checkout-btn" onClick={handleCheckout}>
            Checkout
          </button>
          <button className="clear-btn" onClick={clearCart}>
            Clear Cart
          </button>
          <button className="print-btn" onClick={handlePrint}>
            Print Receipt
          </button>
        </div>
      </aside>

      {/* ── Hidden receipt (visible only when printing) ── */}
      {receiptData && (
        <div className="receipt-print">
          <h2>LPG Store</h2>
          <p className="receipt-sub">Official Receipt</p>
          <p>Receipt #: {receiptData.receiptNumber}</p>
          <p>Date: {receiptData.date}</p>
          <hr />
          <table>
            <thead>
              <tr>
                <th align="left">Item</th>
                <th align="right">Qty</th>
                <th align="right">Price</th>
                <th align="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {receiptData.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td align="right">{item.qty}</td>
                  <td align="right">₱{item.price.toFixed(2)}</td>
                  <td align="right">₱{(item.price * item.qty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <hr />
          <p>
            <strong>Total:</strong> ₱{receiptData.total.toFixed(2)}
          </p>
          <p>
            <strong>Cash:</strong> ₱{receiptData.cash.toFixed(2)}
          </p>
          <p>
            <strong>Change:</strong> ₱{receiptData.change.toFixed(2)}
          </p>
          <hr />
          <p className="receipt-thanks">Thank you for your purchase!</p>
        </div>
      )}
    </div>
  );
}