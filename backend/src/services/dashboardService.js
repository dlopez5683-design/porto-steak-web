const Sale = require("../models/Sale");

const Purchase = require("../models/Purchase");

const Product = require("../models/Product");

const Promotion = require("../models/Promotion");

const InventoryMovement = require("../models/InventoryMovement");

const { IN_TYPES, OUT_TYPES } = require("./inventoryService");

const {
  BUSINESS_TIME_ZONE,
  roundMoney,
  roundQuantity,
  getTodayRange,
  getMonthRange,
  getLastNDays,
} = require("../utils/dashboardUtils");

// crear metricas de ventas

const getSalesMetrics = async (start, end) => {
  const result = await Sale.aggregate([
    {
      $match: {
        status: "CONFIRMED",

        saleDate: {
          $gte: start,
          $lte: end,
        },
      },
    },

    {
      $group: {
        _id: null,

        total: {
          $sum: "$total",
        },

        count: {
          $sum: 1,
        },

        averageTicket: {
          $avg: "$total",
        },
      },
    },
  ]);

  if (result.length === 0) {
    return {
      total: 0,
      count: 0,
      averageTicket: 0,
    };
  }

  return {
    total: roundMoney(result[0].total),

    count: result[0].count,

    averageTicket: roundMoney(result[0].averageTicket),
  };
};

//crear metricas de compras

const getPurchaseMetrics = async (start, end) => {
  const result = await Purchase.aggregate([
    {
      $match: {
        status: "CONFIRMED",

        purchaseDate: {
          $gte: start,
          $lte: end,
        },
      },
    },

    {
      $group: {
        _id: null,

        total: {
          $sum: "$total",
        },

        count: {
          $sum: 1,
        },

        averagePurchase: {
          $avg: "$total",
        },
      },
    },
  ]);

  if (result.length === 0) {
    return {
      total: 0,
      count: 0,
      averagePurchase: 0,
    };
  }

  return {
    total: roundMoney(result[0].total),

    count: result[0].count,

    averagePurchase: roundMoney(result[0].averagePurchase),
  };
};

//crear fotografia completa del inventario

const getInventorySnapshot = async () => {
  const [products, stockRows] = await Promise.all([
    Product.find({
      active: true,
    })
      .select("code name unit minimumStock")
      .lean(),

    InventoryMovement.aggregate([
      {
        $group: {
          _id: "$product",

          stock: {
            $sum: {
              $switch: {
                branches: [
                  {
                    case: {
                      $in: ["$type", IN_TYPES],
                    },

                    then: "$quantity",
                  },

                  {
                    case: {
                      $in: ["$type", OUT_TYPES],
                    },

                    then: {
                      $multiply: ["$quantity", -1],
                    },
                  },
                ],

                default: 0,
              },
            },
          },
        },
      },
    ]),
  ]);
  const stockMap = new Map();

  stockRows.forEach((row) => {
    stockMap.set(
      String(row._id),

      roundQuantity(row.stock),
    );
  });

  const inventory = products.map((product) => {
    const stock = stockMap.get(String(product._id)) || 0;

    return {
      productId: product._id,

      code: product.code,

      name: product.name,

      unit: product.unit,

      stock,

      minimumStock: product.minimumStock,

      outOfStock: stock <= 0,

      lowStock: stock <= product.minimumStock,
    };
  });
  const lowStockProducts = inventory
    .filter((item) => item.lowStock)
    .sort((first, second) => first.stock - second.stock);

  const outOfStockProducts = inventory.filter((item) => item.outOfStock);

  return {
    totalProducts: inventory.length,

    lowStockCount: lowStockProducts.length,

    outOfStockCount: outOfStockProducts.length,

    lowStockProducts: lowStockProducts.slice(0, 10),

    inventory,
  };
};

//crear metricas de productos mas vendido

const getTopProducts = async (start, end) => {
  const result = await Sale.aggregate([
    {
      $match: {
        status: "CONFIRMED",

        saleDate: {
          $gte: start,
          $lte: end,
        },
      },
    },

    {
      $unwind: "$items",
    },

    {
      $group: {
        _id: "$items.product",

        code: {
          $first: "$items.productCode",
        },

        name: {
          $first: "$items.productName",
        },

        unit: {
          $first: "$items.unit",
        },

        quantitySold: {
          $sum: "$items.quantity",
        },

        revenue: {
          $sum: "$items.subtotal",
        },
      },
    },

    {
      $sort: {
        revenue: -1,
      },
    },

    {
      $limit: 5,
    },
  ]);

  return result.map((item) => ({
    productId: item._id,

    code: item.code,

    name: item.name,

    unit: item.unit,

    quantitySold: roundQuantity(item.quantitySold),

    revenue: roundMoney(item.revenue),
  }));
};

// Crear gráfico de ventas de los últimos 7 días

const getSalesTrend = async () => {
  const { labels, start, end } = getLastNDays(7);

  const result = await Sale.aggregate([
    {
      $match: {
        status: "CONFIRMED",

        saleDate: {
          $gte: start,
          $lte: end,
        },
      },
    },

    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",

            date: "$saleDate",

            timezone: BUSINESS_TIME_ZONE,
          },
        },

        total: {
          $sum: "$total",
        },

        count: {
          $sum: 1,
        },
      },
    },

    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  const resultMap = new Map();

  result.forEach((item) => {
    resultMap.set(item._id, item);
  });

  return labels.map((date) => {
    const row = resultMap.get(date);

    return {
      date,

      total: row ? roundMoney(row.total) : 0,

      salesCount: row ? row.count : 0,
    };
  });
};

//promociones activas

const getActivePromotions = async () => {
  const now = new Date();

  const promotions = await Promotion.find({
    active: true,

    publicVisible: true,

    startDate: {
      $lte: now,
    },

    endDate: {
      $gte: now,
    },
  })
    .select(
      "code title type basePrice promotionalPrice discountPercentage endDate",
    )

    .sort({
      endDate: 1,
    })

    .limit(5)

    .lean();

  return {
    count: await Promotion.countDocuments({
      active: true,

      publicVisible: true,

      startDate: {
        $lte: now,
      },

      endDate: {
        $gte: now,
      },
    }),

    promotions,
  };
};

//ultimas ventas

const getRecentSales = async () => {
  return await Sale.find()
    .select("saleNumber saleDate total paymentMethod status customer createdBy")

    .populate("createdBy", "name")

    .sort({
      createdAt: -1,
    })

    .limit(5)

    .lean();
};

//ultimas compras

const getRecentPurchases = async () => {
  return await Purchase.find()
    .select(
      "purchaseNumber purchaseDate total paymentMethod paymentStatus status supplier createdBy",
    )

    .populate("supplier", "name businessName")

    .populate("createdBy", "name")

    .sort({
      createdAt: -1,
    })

    .limit(5)

    .lean();
};
//resumen general

const getDashboardSummary = async () => {
  const today = getTodayRange();

  const month = getMonthRange();

  const [
    salesToday,
    purchasesToday,
    salesMonth,
    purchasesMonth,
    inventory,
    topProducts,
    salesTrend,
    activePromotions,
    recentSales,
    recentPurchases,
  ] = await Promise.all([
    getSalesMetrics(today.start, today.end),

    getPurchaseMetrics(today.start, today.end),

    getSalesMetrics(month.start, month.end),

    getPurchaseMetrics(month.start, month.end),

    getInventorySnapshot(),

    getTopProducts(month.start, month.end),

    getSalesTrend(),

    getActivePromotions(),

    getRecentSales(),

    getRecentPurchases(),
  ]);
  const salesMinusPurchases = roundMoney(
    salesMonth.total - purchasesMonth.total,
  );

  //Respuesta Dashboard

  return {
    generatedAt: new Date(),

    cards: {
      salesToday: {
        total: salesToday.total,

        count: salesToday.count,

        averageTicket: salesToday.averageTicket,
      },

      purchasesToday: {
        total: purchasesToday.total,

        count: purchasesToday.count,
      },

      salesMonth: {
        total: salesMonth.total,

        count: salesMonth.count,

        averageTicket: salesMonth.averageTicket,
      },

      purchasesMonth: {
        total: purchasesMonth.total,

        count: purchasesMonth.count,
      },

      salesMinusPurchasesMonth: salesMinusPurchases,

      lowStockProducts: inventory.lowStockCount,

      outOfStockProducts: inventory.outOfStockCount,

      activePromotions: activePromotions.count,
    },

    inventory: {
      totalProducts: inventory.totalProducts,

      lowStockCount: inventory.lowStockCount,

      outOfStockCount: inventory.outOfStockCount,

      lowStockProducts: inventory.lowStockProducts,
    },

    topProducts,

    salesTrend,

    activePromotions: activePromotions.promotions,

    recentSales,

    recentPurchases,
  };
};

module.exports = {
  getDashboardSummary,
};
