const Order = require("../models/Order.model");
const Cart = require("../models/Cart.model");
const { clean } = require("./Cart.controller");
const User = require("../models/User.model");
const Product = require("../models/Product.model");

const createOrderHistory = async (req, res) => {
  try {
    const userId = req.userId;
    const { paymentResponse } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "User ID not found" });
    }

    if (!paymentResponse) {
      return res.status(400).json({ message: "Payment response is required" });
    }

    // Lấy cart items với populate product
    const cartItems = await Cart.find({ userId }).populate('product');
    if (!cartItems.length) {
      return res.status(400).json({ message: "Giỏ hàng trống" });
    }

    // Tạo items array cho order theo OrderItemSchema
    const items = cartItems.map(cart => ({
      name: cart.product.productName,
      quantity: cart.quantity,
      price: cart.product.ProductPrice
    }));

    // Tính tổng tiền
    const subtotal = items.reduce((sum, item) => 
      sum + (item.price * item.quantity), 0
    );

    // Tạo order mới theo OrderSchema
    const newOrder = new Order({
      userId,
      items,
      subtotal,
      total: paymentResponse.amount || subtotal,
      status: 'Processing',
      paymentDetails: {
        transactionId: paymentResponse.zp_trans_token,
        orderToken: paymentResponse.order_token,
        paymentMethod: 'ZALOPAY',
        returnMessage: paymentResponse.return_message
      }
    });

    // Lưu order - orderNumber sẽ tự động được tạo qua pre save
    const savedOrder = await newOrder.save();

    // Xóa cart items đã order
    for (const cart of cartItems) {
      await clean({ body: { _id: cart._id } }, { status: () => ({ json: () => {} }) });
    }

    res.status(201).json({
      message: "Đặt hàng thành công",
      order: savedOrder
    });

  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: error.message });
  }
};
const getOrdersByUserId = async (req, res) => {
  try {
      const { userId } = req.params;
      console.log("Fetching orders for userId:", userId);
      
      const orders = await Order.find({ userId })
          .sort({ createdAt: -1 }); // Sắp xếp theo thời gian mới nhất
      
      console.log("Found orders:", orders);
      res.json(orders);
  } catch (error) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: error.message });
  }
};

const getOrdersByDistributorProducts = async (req, res) => {
    try {
        const distributorId = req.params.distributorId;
        console.log("Fetching orders for distributor products:", distributorId);

        // 1. Lấy tất cả sản phẩm của distributor
        const distributorProducts = await Product.find({ userId: distributorId });
        const productIds = distributorProducts.map(product => product._id.toString());

        console.log("Distributor product IDs:", productIds);

        // 2. Lấy các order có chứa sản phẩm của distributor
        const allOrders = await Order.find({
            'items.productId': { $in: productIds }
        }).sort({ createdAt: -1 });

        console.log(`Found ${allOrders.length} orders containing distributor products`);

        const ordersWithBuyerInfo = await Promise.all(
            allOrders.map(async (order) => {
                const buyer = await User.findById(order.userId);
                return {
                    ...order.toObject(),
                    buyerName: buyer ? buyer.userName : 'Unknown'
                };
            })
        );

        console.log(`Processed ${ordersWithBuyerInfo.length} orders with buyer info`);
        res.json(ordersWithBuyerInfo);

    } catch (error) {
        console.error("Error fetching distributor orders:", error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
  createOrderHistory,
  getOrdersByUserId,
  getOrdersByDistributorProducts
};
