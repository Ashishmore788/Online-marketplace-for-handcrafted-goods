import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Container,
  Row,
  Col,
  Table,
  Button,
  Card,
  Modal,
  Form,
} from "react-bootstrap";
import { BsTrash } from "react-icons/bs";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  useStripe,
  useElements,
  CardElement,
} from "@stripe/react-stripe-js";
import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

const API_URL = "http://localhost:5000";
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({
  clientSecret,
  cartItems,
  totalAmount,
  address,
  onClose,
  onOrderPlaced,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const authToken = localStorage.getItem("token");

  const handleCardOrder = async (paymentIntentId) => {
    const response = await axios.post(
      `${API_URL}/api/orders/place-order`,
      {
        cartItems,
        totalAmount,
        address,
        paymentMethod: "Credit Card",
        paymentIntentId,
      },
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to place order.");
    }

    onOrderPlaced(response.data.orderId);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      toast.error("Payment gateway is still loading.");
      return;
    }

    setIsProcessing(true);
    setPaymentError("");

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error("Card details are missing.");
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      );

      if (error) {
        throw new Error(error.message || "Payment failed.");
      }

      if (paymentIntent?.status !== "succeeded") {
        throw new Error("Payment did not complete successfully.");
      }

      await handleCardOrder(paymentIntent.id);
      toast.success("Payment successful. Order placed!");
      onClose();
    } catch (error) {
      setPaymentError(error.message || "Something went wrong.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <CardElement className="mb-3 p-3 border rounded funky-card-input" />
      {paymentError ? <div className="text-danger mb-3">{paymentError}</div> : null}
      <div className="d-flex justify-content-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={isProcessing}>
          Cancel
        </Button>
        <Button type="submit" className="funky-primary-btn border-0" disabled={!stripe || isProcessing}>
          {isProcessing ? "Processing..." : "Pay Securely"}
        </Button>
      </div>
    </Form>
  );
};

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [quantityTimeouts, setQuantityTimeouts] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [userName, setUserName] = useState("");
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: "",
  });

  const authToken = localStorage.getItem("token");
  const userId = JSON.parse(localStorage.getItem("user") || "{}")?.id;

  useEffect(() => {
    fetchUserDetails();
    fetchCartItems();
  }, [authToken, userId]);

  const fetchUserDetails = async () => {
    if (!authToken || !userId) return;

    try {
      const response = await axios.get(`${API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (response.data?.name) {
        setUserName(response.data.name);
      }
    } catch (error) {
      toast.error("Error fetching user details.");
      console.error("Error fetching user details:", error);
    }
  };

  const fetchCartItems = async () => {
    if (!authToken || !userId) return;

    try {
      const response = await axios.get(`${API_URL}/api/users/cart/`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (response.data.success) {
        setCartItems(response.data.cart);
      }
    } catch (error) {
      toast.error("Error fetching cart items.");
      console.error("Error fetching cart items:", error);
    }
  };

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity < 1) return;

    setCartItems((prevCart) =>
      prevCart.map((item) =>
        item.product._id === productId
          ? { ...item, quantity: newQuantity }
          : item
      )
    );

    clearTimeout(quantityTimeouts[productId]);
    const timeout = setTimeout(
      () => updateQuantity(productId, newQuantity),
      600
    );
    setQuantityTimeouts((prev) => ({ ...prev, [productId]: timeout }));
  };

  const updateQuantity = async (productId, newQuantity) => {
    try {
      await axios.post(
        `${API_URL}/api/users/cart/update`,
        { productId, quantity: newQuantity },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      toast.success("Quantity updated.");
    } catch (error) {
      toast.error("Error updating quantity.");
      console.error("Error updating quantity:", error);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      await axios.delete(`${API_URL}/api/users/cart/remove`, {
        headers: { Authorization: `Bearer ${authToken}` },
        data: { productId },
      });
      toast.success("Item removed from cart.");
      fetchCartItems();
    } catch (error) {
      toast.error("Error removing item.");
      console.error("Error removing item:", error);
    }
  };

  const clearCart = async () => {
    await Promise.all(
      cartItems.map((item) =>
        axios.delete(`${API_URL}/api/users/cart/remove`, {
          headers: { Authorization: `Bearer ${authToken}` },
          data: { productId: item.product._id },
        })
      )
    );
  };

  const finalizeOrder = async (orderId) => {
    await clearCart();
    setCartItems([]);
    window.location.href = `/orderbill/${orderId}`;
  };

  const placeCodOrder = async () => {
    try {
      const response = await axios.post(
        `${API_URL}/api/orders/place-order`,
        {
          cartItems,
          totalAmount: totalPrice,
          address,
          paymentMethod: "COD",
        },
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );

      if (!response.data.success) {
        throw new Error(response.data.message || "Failed to place order.");
      }

      toast.success("Order placed successfully.");
      setShowAddressModal(false);
      await finalizeOrder(response.data.orderId);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      console.error("COD order failed:", error);
    }
  };

  const handleProceedToCheckout = () => setShowAddressModal(true);

  const handleAddressChange = (event) => {
    setAddress({ ...address, [event.target.name]: event.target.value });
  };

  const handleSubmitAddress = async () => {
    if (
      !address.street.trim() ||
      !address.city.trim() ||
      !address.state.trim() ||
      !address.zip.trim()
    ) {
      toast.error("Please enter a complete delivery address.");
      return;
    }

    if (paymentMethod === "COD") {
      await placeCodOrder();
      return;
    }

    try {
      const { data } = await axios.post(
        `${API_URL}/api/orders/create-payment-intent`,
        {
          amount: totalPrice,
          customerAddress: {
            line1: address.street,
            city: address.city,
            state: address.state,
            postal_code: address.zip,
            country: "IN",
          },
          userName,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (!data.clientSecret) {
        throw new Error(data.message || "Payment could not be initialized.");
      }

      setClientSecret(data.clientSecret);
      setShowAddressModal(false);
      setShowPaymentModal(true);
      toast.success("Secure payment started.");
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      console.error("Payment initialization failed:", error);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const gst = subtotal * 0.18;
  const deliveryCharge = cartItems.length ? 40 : 0;
  const totalPrice = subtotal + gst + deliveryCharge;

  if (!cartItems.length) {
    return (
      <>
        <Navbar />
        <div className="funky-empty-state">
          <div className="fs-1">Cart</div>
          <h2 className="fw-bold mt-3">Your cart is empty</h2>
          <p className="funky-body-copy">
            Add a few products and come back when you are ready to check out.
          </p>
          <Link to="/shop" className="mt-4 px-4 py-2 btn btn-lg funky-primary-btn text-decoration-none">
            Start Shopping
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <ToastContainer />

      <Container className="py-5">
        <Row className="g-4">
          <Col lg={8}>
            <div className="funky-surface-card p-4">
              <h3 className="fw-bold mb-4">Shopping Cart</h3>
              <Table responsive borderless className="text-center align-middle funky-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item) => (
                    <tr key={item.product._id}>
                      <td className="d-flex align-items-center">
                        <img
                          src={`${API_URL}/uploads/${item.product.images?.[0]}`}
                          alt={item.product.name}
                          width="60"
                          className="rounded me-3"
                        />
                        <span className="text-start">{item.product.name}</span>
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.quantity}
                          min="1"
                          className="form-control w-50 mx-auto funky-input"
                          onChange={(event) =>
                            handleQuantityChange(
                              item.product._id,
                              Number.parseInt(event.target.value, 10)
                            )
                          }
                        />
                      </td>
                      <td>Rs. {(item.product.price * item.quantity).toFixed(2)}</td>
                      <td>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => removeFromCart(item.product._id)}
                        >
                          <BsTrash />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Col>

          <Col lg={4}>
            <Card className="funky-surface-card p-4 border-0">
              <h4 className="fw-bold">Order Summary</h4>
              <hr />
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span>Rs. {subtotal.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>GST (18%):</span>
                <span>Rs. {gst.toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span>Delivery:</span>
                <span>Rs. {deliveryCharge.toFixed(2)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total:</span>
                <span className="funky-price-tag">Rs. {totalPrice.toFixed(2)}</span>
              </div>
              <Button
                className="w-100 mt-3 funky-primary-btn border-0"
                onClick={handleProceedToCheckout}
              >
                Proceed to Checkout
              </Button>
            </Card>
          </Col>
        </Row>
      </Container>

      <Footer />

      <Modal show={showAddressModal} onHide={() => setShowAddressModal(false)} centered>
        <Modal.Header closeButton className="funky-modal">
          <Modal.Title>Shipping and Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="funky-modal">
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="funky-label">Street Address</Form.Label>
              <Form.Control
                required
                name="street"
                className="funky-input"
                value={address.street}
                onChange={handleAddressChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="funky-label">City</Form.Label>
              <Form.Control
                required
                name="city"
                className="funky-input"
                value={address.city}
                onChange={handleAddressChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="funky-label">State</Form.Label>
              <Form.Control
                required
                name="state"
                className="funky-input"
                value={address.state}
                onChange={handleAddressChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="funky-label">ZIP Code</Form.Label>
              <Form.Control
                required
                name="zip"
                className="funky-input"
                value={address.zip}
                onChange={handleAddressChange}
              />
            </Form.Group>
            <Form.Group>
              <Form.Label className="funky-label">Payment Method</Form.Label>
              <Form.Select
                className="funky-select"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
              >
                <option value="COD">Cash on Delivery</option>
                <option value="Credit Card">Card / Stripe</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer className="funky-modal">
          <Button variant="secondary" onClick={() => setShowAddressModal(false)}>
            Cancel
          </Button>
          <Button className="funky-primary-btn border-0" onClick={handleSubmitAddress}>
            {paymentMethod === "COD" ? "Place COD Order" : "Continue to Payment"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showPaymentModal} onHide={() => setShowPaymentModal(false)} size="lg" centered>
        <Modal.Header closeButton className="funky-modal">
          <Modal.Title>Complete Secure Payment</Modal.Title>
        </Modal.Header>
        <Modal.Body className="funky-modal">
          {clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm
                clientSecret={clientSecret}
                cartItems={cartItems}
                totalAmount={totalPrice}
                address={address}
                onClose={() => setShowPaymentModal(false)}
                onOrderPlaced={finalizeOrder}
              />
            </Elements>
          ) : null}
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Cart;
