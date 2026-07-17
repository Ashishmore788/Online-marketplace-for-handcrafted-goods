import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";
import backgroundImage from "../assets/images/hero.jpg";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import categoriesData from "../data/categories";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSubCategory, setSelectedSubCategory] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const API_URL = "http://localhost:5000";

  const getAverageRating = (product) => {
    if (!Array.isArray(product?.ratings) || product.ratings.length === 0) {
      return 0;
    }

    const total = product.ratings.reduce(
      (sum, entry) => sum + (entry.rating || 0),
      0
    );

    return total / product.ratings.length;
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);
        const data = await response.json();
        const normalizedProducts = data.map((product) => ({
          ...product,
          rating: getAverageRating(product),
        }));

        setProducts(normalizedProducts);
        setFilteredProducts(normalizedProducts);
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

  useEffect(() => {
    let updatedProducts = [...products];

    if (selectedCategory !== "All") {
      updatedProducts = updatedProducts.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (selectedSubCategory) {
      updatedProducts = updatedProducts.filter(
        (product) => product.subcategory === selectedSubCategory
      );
    }

    if (selectedPrice !== "All") {
      const [min, max] = selectedPrice.split("-").map(Number);
      updatedProducts = updatedProducts.filter(
        (product) => product.price >= min && product.price <= max
      );
    }

    if (selectedRating !== "All") {
      updatedProducts = updatedProducts.filter(
        (product) => Math.floor(product.rating || 0) >= Number(selectedRating)
      );
    }

    setFilteredProducts(updatedProducts);
  }, [
    selectedCategory,
    selectedSubCategory,
    selectedPrice,
    selectedRating,
    products,
  ]);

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
        className="funky-subhero text-center"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(18, 11, 44, 0.82), rgba(0, 0, 0, 0.48)), url(${backgroundImage})`,
        }}
      >
        <div className="container">
          <span className="funky-kicker">Full Catalog</span>
          <h1 className="mt-3">Shop the louder side of handmade</h1>
          <p>
            Filter by vibe, by price, and by proof. The catalog now feels like a
            proper storefront, not a list of leftovers.
          </p>
        </div>
      </section>

      <section className="container py-5">
        <div className="funky-filter-panel mb-5">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label funky-label">Category</label>
              <select
                className="form-select funky-select"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedSubCategory("");
                }}
              >
                <option value="All">All</option>
                {categoriesData.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label funky-label">Sub-category</label>
              <select
                className="form-select funky-select"
                value={selectedSubCategory}
                onChange={(e) => setSelectedSubCategory(e.target.value)}
              >
                <option value="">All</option>
                {(categoriesData.find((c) => c.name === selectedCategory)
                  ?.subcategories || []
                ).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label funky-label">Price Range</label>
              <select
                className="form-select funky-select"
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
              >
                <option value="All">All</option>
                <option value="0-500">Rs. 0 - Rs. 500</option>
                <option value="501-1000">Rs. 501 - Rs. 1000</option>
                <option value="1001-2000">Rs. 1001 - Rs. 2000</option>
                <option value="2001-5000">Rs. 2001 - Rs. 5000</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label funky-label">Rating</label>
              <select
                className="form-select funky-select"
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
              >
                <option value="All">All</option>
                <option value="4">4+ stars</option>
                <option value="3">3+ stars</option>
                <option value="2">2+ stars</option>
                <option value="1">1+ star</option>
              </select>
            </div>
          </div>
        </div>

        <div className="funky-section-heading text-center mx-auto mb-5">
          <span className="funky-kicker">Shop Grid</span>
          <h2>Find your next flex</h2>
          <p>
            {filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"} matched your filters.
          </p>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-light" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {filteredProducts.length === 0 ? (
              <p className="text-center text-light">No products found.</p>
            ) : (
              filteredProducts.map((product) => (
                <div className="col-md-4" key={product._id}>
                  <div className="card border-0 shadow-sm rounded-4 h-100 funky-product-card">
                    <img
                      src={`${API_URL}/uploads/${product.images[0]}`}
                      alt={product.name}
                      className="card-img-top rounded-top-4"
                      style={{ height: "220px", objectFit: "cover" }}
                    />
                    <div className="card-body text-center">
                      <h6 className="card-title fw-bold">{product.name}</h6>
                      <p className="text-muted small">{product.description}</p>
                      <p className="funky-price-tag fs-6 mb-2">Rs. {product.price}</p>
                      <p className="funky-rating-copy mb-3">
                        {product.rating.toFixed(1)} star average
                      </p>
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
              ))
            )}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Shop;
