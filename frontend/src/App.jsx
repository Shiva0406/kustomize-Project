import React, { useEffect, useMemo, useState } from "react";

// Kubernetes mounts this runtime file. Local development uses these safe defaults.
const runtime = window.ICECREAM_CONFIG || {
  environment: "local",
  banner: "A little scoop of happiness",
  accent: "#e85d8f"
};

const fallbackMenu = [
  { id: 1, name: "Strawberry Cloud", description: "Fresh strawberry, vanilla cream, tiny marshmallow clouds.", price: 4.5, emoji: "🍓", tag: "Fan favorite" },
  { id: 2, name: "Midnight Chocolate", description: "Deep cocoa, chocolate curls, a little sea salt.", price: 5, emoji: "🍫", tag: "Rich & dreamy" },
  { id: 3, name: "Mango Sunshine", description: "Bright mango sorbet with a tropical finish.", price: 4.75, emoji: "🥭", tag: "Dairy-free" },
  { id: 4, name: "Pistachio Picnic", description: "Roasted pistachio, creamy milk, crunchy bits.", price: 5.25, emoji: "🍦", tag: "Small-batch" }
];

export default function App() {
  const [menu, setMenu] = useState(fallbackMenu);
  const [cart, setCart] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Load products from the API; keep a local menu available if API is offline.
  useEffect(() => {
    fetch("/api/products")
      .then((response) => {
        if (!response.ok) throw new Error("API response was not successful");
        return response.json();
      })
      .then((data) => setMenu(data.products))
      .catch(() => setMessage("Showing our sample menu — the shop API is not connected yet."))
      .finally(() => setLoading(false));
  }, []);

  // Calculate the cart total from current quantities and menu prices.
  const total = useMemo(
    () => menu.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0),
    [menu, cart]
  );

  function addItem(id) {
    setCart((current) => ({ ...current, [id]: (current[id] || 0) + 1 }));
    setMessage("Added a scoop to your cart!");
  }

  async function checkout() {
    const items = Object.entries(cart)
      .filter(([, quantity]) => quantity > 0)
      .map(([productId, quantity]) => ({ productId: Number(productId), quantity }));

    if (!items.length) {
      setMessage("Add a scoop first, then checkout.");
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Checkout failed");
      setMessage(`Order ${result.order.id} placed — enjoy your scoops!`);
      setCart({});
    } catch {
      setMessage("Checkout demo is unavailable. Please try again when the API is running.");
    }
  }

  return (
    <div className="app-shell" style={{ "--accent": runtime.accent }}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Scoop and Smile home">
          <span className="brand-mark">🍦</span><span>Scoop <em>&</em> Smile</span>
        </a>
        <nav><a href="#flavors">Flavors</a><a href="#story">Our story</a></nav>
        <a className="cart-pill" href="#cart">🛍 Cart <b>{Object.values(cart).reduce((a, b) => a + b, 0)}</b></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">HAND-SCOOPED JOY, EVERY DAY</span>
            <h1>Life is better<br />with a <span>little swirl.</span></h1>
            <p>Small-batch ice cream, big-time smiles. Find your new favorite flavor and make today delicious.</p>
            <a className="primary-button" href="#flavors">Explore the flavors <span>↗</span></a>
            <div className="social-proof"><span className="avatar-stack">🍓 🍫 🥭</span><span><strong>4.9/5</strong> from happy scoopers</span></div>
          </div>
          <div className="hero-art" aria-label="Illustration of colorful ice cream scoops">
            <div className="sunburst"></div><div className="floating-star star-one">✦</div><div className="floating-star star-two">✧</div>
            <div className="icecream-cone"><div className="scoop scoop-pink"></div><div className="scoop scoop-yellow"></div><div className="scoop scoop-purple"></div><div className="cone"></div></div>
            <div className="art-note">made with<br /><b>extra love</b> ♡</div>
          </div>
        </section>

        <div className="environment-note">✨ {runtime.banner} <small>· {runtime.environment} environment</small></div>

        <section className="flavors-section" id="flavors">
          <div className="section-heading"><div><span className="eyebrow">THE SCOOP MENU</span><h2>Meet your new <span>happy place.</span></h2></div><p>Real ingredients. Ridiculously good flavors.</p></div>
          {loading && <p className="status">Waking up the flavor machine…</p>}
          <div className="flavor-grid">
            {menu.map((item) => (
              <article className="flavor-card" key={item.id}>
                <div className={`flavor-art flavor-${item.id}`}><span className="flavor-emoji">{item.emoji}</span><span className="flavor-tag">{item.tag}</span></div>
                <div className="flavor-details"><div><h3>{item.name}</h3><p>{item.description}</p></div><div className="flavor-buy"><strong>${item.price.toFixed(2)}</strong><button onClick={() => addItem(item.id)} aria-label={`Add ${item.name} to cart`}>+</button></div></div>
              </article>
            ))}
          </div>
        </section>

        <section className="story-section" id="story"><div className="story-icon">💗</div><div><span className="eyebrow">A LITTLE ABOUT US</span><h2>Good days start<br />with <span>good scoops.</span></h2><p>We believe the best memories are made around a shared tub, a sunny sidewalk, and one more tiny taste. That’s why every batch is made with care and a generous sprinkle of joy.</p></div></section>

        <section className="cart-section" id="cart"><div><span className="eyebrow">YOUR SCOOP STASH</span><h2>Ready for a <span>sweet treat?</span></h2><p className="cart-total">Cart total: <strong>${total.toFixed(2)}</strong></p></div><button className="primary-button" onClick={checkout}>Place demo order <span>→</span></button></section>
        {message && <div className="toast" role="status">{message}<button onClick={() => setMessage("")} aria-label="Dismiss message">×</button></div>}
      </main>
      <footer>Made with <span>♥</span> and a little extra sprinkles · Scoop & Smile</footer>
    </div>
  );
}
