const orderService = require('../services/orderService');
const {
  createOrderSchema,
  updateStatusSchema,
} = require('../validation/orderSchemas');

function listOrders(req, res, next) {
  try {
    const { status } = req.query;
    const orders = orderService.listOrders({ status });
    res.json({ data: orders });
  } catch (err) {
    next(err);
  }
}

function createOrder(req, res, next) {
  try {
    const payload = createOrderSchema.parse(req.body);
    const order = orderService.createOrder(payload);
    res.status(201).json({ data: order });
  } catch (err) {
    next(err);
  }
}

function updateOrderStatus(req, res, next) {
  try {
    const { status } = updateStatusSchema.parse(req.body);
    const order = orderService.updateOrderStatus(req.params.id, status);
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listOrders,
  createOrder,
  updateOrderStatus,
};
