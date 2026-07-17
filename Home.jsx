import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";
import backgroundImage from "../assets/images/hero.jpg";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import CategorySection from "../Components/CategorySection";

const LandingPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const API_URL = "http://localhost:5000";

  const featuredProducts = products.slice(0, 6);
  const featuredStats = [
    { label: "Independent Makers", value: "120+" },
    { label: "Verified Reviews", value: "2.4K" },
    { label: "Fast Dispatch Cities", value: "30+" },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();

    try {
      const loggedInUser = JSON.parse(localStorage.getItem("user"));
      setUser(loggedInUser || null);
    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  }, []);

  const addToWishlist = async (product) => {
    if (!user) {
      toast.warn("Please login to add items to your wishlist!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authentication required. Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/wishlist/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product._id }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to add to wishlist.");
      }

      toast.success(`${product.name} added to wishlist!`);
    } catch (error) {
      toast.error(error.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="funky-page-shell">
      <Navbar />
      <ToastContainer position="top-right" autoClose={3000} />

      <section
        className="funky-hero text-center d-flex align-items-center justify-content-center position-relative px-3"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(17, 11, 44, 0.72), rgba(0, 0, 0, 0.45)), url(${backgroundImage})`,
        }}
      >
        <div className="container position-relative">
          <div className="funky-hero-badge mb-3">New season. Loud energy.</div>
          <h1 className="funky-hero-title">
            Funky finds for people who do not shop beige.
          </h1>
          <p className="funky-hero-copy">
            Discover handmade drops, art-led accessories, and crafted pieces
            with a little swagger. This is where independent creativity gets
            dressed up and shipped fast.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
            <a href="#products" className="btn btn-lg funky-primary-btn px-4">
              Explore the Drop
            </a>
            <Link to="/shop" className="btn btn-lg funky-outline-btn px-4">
              Browse All
            </Link>
          </div>

          <div className="row g-3 mt-5">
            {featuredStats.map((stat) => (
              <div key={stat.label} className="col-12 col-md-4">
                <div className="funky-stat-card">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="py-5">
        <div className="container">
          <div className="funky-section-heading text-center mx-auto mb-5">
            <span className="funky-kicker">Featured Drop</span>
            <h2>Fresh picks with attitude</h2>
            <p>
              Curated pieces from sellers who know how to make a first
              impression.
            </p>
          </div>

          {loading ? (
            <div className="d-flex justify-content-center">
              <div className="spinner-border text-secondary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div
              className="d-flex flex-wrap justify-content-center"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {featuredProducts.map((product) => (
                <div key={product._id}>
                  <div className="card border-0 shadow-sm rounded-4 h-100 funky-product-card">
                    <div className="position-relative">
                      <img
                        src={`http://localhost:5000/uploads/${product.images[0]}`}
                        alt={product.name}
                        className="card-img-top rounded-top-4"
                        style={{ height: "220px", objectFit: "cover" }}
                      />
                      <span className="funky-card-pill">
                        {product.category || "Featured"}
                      </span>
                    </div>

                    <div className="card-body text-center py-3 px-3">
                      <h6 className="card-title fw-bold text-dark">{product.name}</h6>
                      <p className="text-muted small">{product.description}</p>
                      <p className="funky-price-tag fs-6 mb-3">Rs. {product.price}</p>
                      <div className="d-flex justify-content-center gap-2 flex-wrap">
                        <button
                          className="btn btn-sm funky-outline-btn"
                          onClick={() => addToWishlist(product)}
                        >
                          Wishlist
                        </button>
                        <Link
                          to={`/product/${product._id}`}
                          className="btn btn-sm funky-primary-btn rounded-pill"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <CategorySection products={products} />

      <section id="features" className="py-5">
        <div className="container">
          <div className="funky-section-heading text-center mx-auto mb-5">
            <span className="funky-kicker">Why It Hits</span>
            <h2>Built for a more alive shopping vibe</h2>
            <p>
              Quick delivery, social proof, and product pages that actually feel
              worth exploring.
            </p>
          </div>

          <div className="row g-4 px-2">
            {[
              {
                icon: "01",
                title: "Fast Delivery",
                text: "Quick shipping for all handcrafted items.",
              },
              {
                icon: "02",
                title: "Affordable Prices",
                text: "Best prices for high-quality goods.",
              },
              {
                icon: "03",
                title: "Exceptional Quality",
                text: "Carefully crafted with precision.",
              },
            ].map((feature) => (
              <div key={feature.title} className="col-12 col-md-4">
                <div className="funky-feature-card text-center p-4 rounded h-100">
                  <div className="funky-feature-index mb-3">{feature.icon}</div>
                  <h5 className="fw-bold">{feature.title}</h5>
                  <p className="mb-0 text-muted">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="featured-callout" className="py-5 text-center">
        <div className="container">
          <div className="funky-callout mx-auto">
            <span className="funky-kicker">Final Nudge</span>
            <h2 className="mb-4">Ready to shop louder?</h2>
            <p className="lead">
              Browse the full catalog, save favorites, drop reviews, and check
              out with a flow that feels more like a real brand than a class
              project.
            </p>
          </div>
          <Link to="/shop" className="btn btn-lg mt-4 funky-primary-btn px-4">
            Browse All Products
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
