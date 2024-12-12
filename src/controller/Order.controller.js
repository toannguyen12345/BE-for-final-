const Order = require("../models/Order.model");
const Cart = require("../models/Cart.model");
const { clean } = require("./Cart.controller");
const User = require("../models/User.model");
const Product = require("../models/Product.model");

const getOrdersByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    console.log("Fetching orders for userId:", userId);
    
    const orders = await Order.find({ userId })
      .populate('items.productId')
      .sort({ createdAt: -1 });
    
    // Thêm tính toán chi tiết cho từng sản phẩm trong mỗi order
    const ordersWithDetails = orders.map(order => {
      const orderObj = order.toObject();
      orderObj.items = orderObj.items.map(item => ({
        ...item,
        itemTotal: item.price * item.quantity
      }));
      return orderObj;
    });
    
    res.json(ordersWithDetails);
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


const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('userId') 
      .populate('items.productId')
      .sort({ createdAt: -1 }); 

    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getOrdersByUserId,
  getOrdersByDistributorProducts,
  getAllOrders
};
