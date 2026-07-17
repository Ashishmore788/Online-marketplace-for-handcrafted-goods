import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Form } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

const API_URL = "http://localhost:5000";

const Product = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({
    rating: "5",
    comment: "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const currentUser = useMemo(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  }, []);

  const getAverageRating = (ratings = []) => {
    if (!Array.isArray(ratings) || ratings.length === 0) {
      return 0;
    }

    const total = ratings.reduce((sum, entry) => sum + (entry.rating || 0), 0);
    return total / ratings.length;
  };

  const hydrateProduct = (rawProduct) => ({
    ...rawProduct,
    brand: rawProduct.seller?.name || "Artisan",
    rating: getAverageRating(rawProduct.ratings),
    reviews: rawProduct.ratings?.length || 0,
  });

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/products/${productId}`);
      setProduct(hydrateProduct(response.data));
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Unable to load product details.");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (selectedProduct, selectedQuantity = 1) => {
    if (!currentUser?.id) {
      toast.warn("Please login to add items to your cart.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Authentication required. Please log in again.");
        return;
      }

      const response = await fetch(`${API_URL}/api/users/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: currentUser.id,
          productId: selectedProduct._id,
          quantity: selectedQuantity,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to add to cart.");
      }

      toast.success(`${selectedProduct.name} added to cart.`);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

  const addToWishlist = async (selectedProduct) => {
    if (!currentUser?.id) {
      toast.warn("Please login to save items to your wishlist.");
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
        body: JSON.stringify({ productId: selectedProduct._id }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to add to wishlist.");
      }

      toast.success(`${selectedProduct.name} added to wishlist.`);
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    }
  };

  const handleReviewSubmit = async (event) => {
    event.preventDefault();

    if (!currentUser?.id) {
      toast.warn("Please login to leave a review.");
      return;
    }

    setSubmittingReview(true);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/api/products/${productId}/reviews`,
        {
          rating: Number(reviewForm.rating),
          comment: reviewForm.comment.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setProduct((prev) =>
        hydrateProduct({
          ...prev,
          ratings: response.data.ratings,
        })
      );
      setReviewForm({ rating: "5", comment: "" });
      toast.success(response.data.message || "Review submitted.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to submit your review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    if (!product?.category) return;

    axios
      .get(`${API_URL}/api/products/category/${product.category}`)
      .then((response) => {
        setRelatedProducts(
          response.data.filter((related) => related._id !== product._id)
        );
      })
      .catch((error) => {
        console.error("Error fetching related products:", error);
      });
  }, [product]);

  if (loading) {
    return <div className="text-center my-5 text-light">Loading product details...</div>;
  }

  if (!product) {
    return <div className="text-center my-5 text-light">Product not found</div>;
  }

  return (
    <>
      <Navbar />
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="funky-page-shell py-5">
        <div className="container">
          <div className="row align-items-start g-4">
            <div className="col-md-6">
              <div className="funky-surface-card p-3">
                <img
                  src={`${API_URL}/uploads/${product.images?.[0]}`}
                  className="img-fluid rounded-4"
                  alt={product.name}
                  style={{ maxHeight: "460px", objectFit: "cover", width: "100%" }}
                />
              </div>
              <div className="row mt-3 gx-2">
                {product.images?.map((thumb, index) => (
                  <div key={index} className="col-3">
                    <img
                      src={`${API_URL}/uploads/${thumb}`}
                      className="img-fluid rounded-4 funky-thumb-image"
                      alt={`${product.name} ${index + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="col-md-6">
              <div className="funky-surface-card p-4">
                <span className="funky-kicker mb-3">{product.category || "Product"}</span>
                <h2 className="funky-detail-title mt-3">{product.name}</h2>
                <p className="funky-detail-subtitle">
                  by {product.seller?.name || "Artisan"} • {product.rating.toFixed(1)} star average
                </p>
                <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
                  <span className="funky-rating-badge">
                    {product.reviews} reviews
                  </span>
                  <span className="funky-stock-copy">
                    Stock available: {product.stock}
                  </span>
                </div>
                <h3 className="funky-price-tag mt-3">Rs. {product.price}</h3>
                <p className="mt-3 funky-body-copy">{product.description}</p>

                <div className="d-flex align-items-center mt-4 gap-2 flex-wrap">
                  <div className="d-flex align-items-center rounded-pill px-2 py-1 funky-qty-box">
                    <button
                      type="button"
                      className="btn btn-sm funky-outline-btn px-2"
                      onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      className="form-control text-center border-0 bg-transparent mx-1 text-light"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(
                          Math.max(1, Number.parseInt(event.target.value, 10) || 1)
                        )
                      }
                      style={{ width: "60px", fontWeight: "bold" }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm funky-outline-btn px-2"
                      onClick={() =>
                        setQuantity((prev) => Math.min(product.stock, prev + 1))
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn funky-primary-btn rounded-pill px-4 py-2"
                    onClick={() => addToCart(product, quantity)}
                  >
                    Add to Cart
                  </button>

                  <button
                    type="button"
                    className="btn funky-outline-btn rounded-pill px-4 py-2"
                    onClick={() => addToWishlist(product)}
                  >
                    Wishlist
                  </button>
                </div>
              </div>

              <div className="funky-surface-card p-4 mt-4">
                <h4 className="funky-detail-section mb-3">Customer Feedback and Rating</h4>
                <Form onSubmit={handleReviewSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label className="funky-label">Rating</Form.Label>
                    <Form.Select
                      className="funky-select"
                      value={reviewForm.rating}
                      onChange={(event) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          rating: event.target.value,
                        }))
                      }
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Very Good</option>
                      <option value="3">3 - Good</option>
                      <option value="2">2 - Fair</option>
                      <option value="1">1 - Poor</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label className="funky-label">Comment</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      className="funky-input"
                      placeholder="Share how the product felt in real use."
                      value={reviewForm.comment}
                      onChange={(event) =>
                        setReviewForm((prev) => ({
                          ...prev,
                          comment: event.target.value,
                        }))
                      }
                    />
                  </Form.Group>
                  <button
                    type="submit"
                    className="btn funky-primary-btn"
                    disabled={submittingReview}
                  >
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </Form>

                <div className="mt-4">
                  {product.ratings?.length ? (
                    product.ratings.map((entry, index) => (
                      <div key={index} className="funky-review-card mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <strong>{entry.user?.name || "Verified Customer"}</strong>
                          <span className="funky-rating-badge">{entry.rating} / 5</span>
                        </div>
                        <p className="mb-0 mt-2 funky-body-copy">
                          {entry.comment || "Customer left a rating without a comment."}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="funky-body-copy">
                      No reviews yet. The first verified customer can set the tone.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="funky-section-heading text-center mx-auto mb-4">
              <span className="funky-kicker">More Like This</span>
              <h2>You may also like</h2>
            </div>
            <div className="row g-4">
              {relatedProducts.length > 0 ? (
                relatedProducts.map((related) => (
                  <div key={related._id} className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100 funky-product-card">
                      <img
                        src={`${API_URL}/uploads/${related.images?.[0]}`}
                        className="img-fluid rounded-top-4"
                        alt={related.name}
                        style={{ height: "220px", objectFit: "cover" }}
                      />
                      <div className="p-3 text-center">
                        <h5 className="fw-bold">{related.name}</h5>
                        <p className="funky-price-tag">Rs. {related.price}</p>
                        <Link
                          to={`/product/${related._id}`}
                          className="btn btn-sm funky-primary-btn w-100 rounded-pill"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-light">No related products found.</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Product;
