import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { auth } from "./firebaseAdmin.js";
import { loadBuiltinPrices } from "./catalogPrices.js";
import { registerFacebookRoutes } from "./fb/routes.js";

dotenv.config();


const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5174",
  "https://pureenza-81408.web.app",
  "https://pureenza.com",
  "https://www.pureenza.com",
  "https://pureenzaamader.vercel.app",
  "https://pureenzamart.vercel.app",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);


app.use(
  express.json({
    limit: "5mb",
    // Facebook webhook-এর স্বাক্ষর যাচাইয়ের জন্য আসল বডি রেখে দেওয়া হয়
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);

/* =========================================
1. DATABASE CONNECTION
========================================= */

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI পাওয়া যায়নি। .env ফাইল পরীক্ষা করুন।");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected successfully!");
    console.log("DATABASE NAME:", mongoose.connection.name);
    console.log("DATABASE HOST:", mongoose.connection.host);

    const [orderCount, productCount, categoryCount] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      Category.countDocuments(),
    ]);

    console.log("TOTAL ORDERS:", orderCount);
    console.log("TOTAL PRODUCTS:", productCount);
    console.log("TOTAL CATEGORIES:", categoryCount);
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

/* =========================================
2. DATABASE SCHEMAS
========================================= */

// PRODUCT SCHEMA
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    costPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    // আগের দাম (ঐচ্ছিক) — সাইটে কেটে দেখানো হয় ও ছাড়ের % বের হয়
    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    // false হলে সাইটে "স্টক আউট" দেখায় ও অর্ডার নেওয়া যায় না
    inStock: {
      type: Boolean,
      default: true,
    },
    weight: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// CATEGORY SCHEMA
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// ORDER SCHEMA
const orderSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
  },
  cartItems: {
    type: Array,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: [
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ],
    default: "Confirmed",
  },
  uid: { type: String, default: "", index: true },
  email: { type: String, default: "", trim: true },
  // অর্ডার কোথা থেকে এল: site (ওয়েবসাইট) বা facebook (Messenger সহকারী)
  source: { type: String, default: "site" },
  fbPsid: { type: String, default: "" },
  statusHistory: [
    {
      status: String,
      note: String,
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// STOCK MOVEMENT SCHEMA
const stockMovementSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["IN", "OUT", "ADJUSTMENT"],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    note: {
      type: String,
      default: "",
    },
    createdBy: {
      type: String,
      default: "ADMIN",
    },
  },
  { timestamps: true }
);

/* =========================================
3. MODELS
========================================= */

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);

const customerSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true },
    email: { type: String, default: "", trim: true },
    name: { type: String, default: "", trim: true },
    phone: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

const StockMovement =
  mongoose.models.StockMovement ||
  mongoose.model("StockMovement", stockMovementSchema);

// কোডে থাকা ১২টি বিল্ট-ইন পণ্যের "স্টকে আছে/স্টক আউট" অবস্থা (অ্যাডমিন থেকে বদলানো যায়)
const StoreFlag =
  mongoose.models.StoreFlag ||
  mongoose.model(
    "StoreFlag",
    new mongoose.Schema(
      {
        productKey: { type: String, required: true, unique: true },
        inStock: { type: Boolean, default: true },
        // মজুদের পরিমাণ (কেজি/লিটার)। null = গণনা হচ্ছে না। অর্ডার এলে নিজে থেকে কমে
        qty: { type: Number, default: null },
        // মজুদ শূন্য হয়ে নিজে থেকে স্টক আউট হয়েছে কি না (মজুদ বাড়লে নিজে থেকে চালু হবে)
        autoOut: { type: Boolean, default: false },
      },
      { timestamps: true }
    )
  );

/* =========================================
4. COMMON HELPERS
========================================= */

const validId = (id) => mongoose.isValidObjectId(id);

const sendError = (res, error, message = "Server error") => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    error: message,
  });
};

const getDateRange = (from, to) => {
  const start = from ? new Date(from) : new Date("2000-01-01T00:00:00.000Z");
  const end = to ? new Date(to) : new Date();

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  if (to) {
    end.setHours(23, 59, 59, 999);
  }

  if (start > end) {
    return null;
  }

  return { start, end };
};

/* =========================================
5. FIREBASE ADMIN AUTHENTICATION
========================================= */

// গ্রাহকের Google/Firebase token যাচাই (লগইন করা থাকলে)
const readCustomer = async (req) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) return null;
  try {
    const decoded = await auth.verifyIdToken(authorization.split(" ")[1]);
    return decoded;
  } catch {
    return null;
  }
};

const requireCustomer = async (req, res, next) => {
  const user = await readCustomer(req);
  if (!user) {
    return res.status(401).json({ success: false, error: "Please sign in" });
  }
  req.customer = user;
  next();
};

const requireAdmin = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Authentication token required",
      });
    }

    const token = authorization.split(" ")[1];
    const decodedToken = await auth.verifyIdToken(token);

    if (decodedToken.uid !== process.env.ADMIN_UID) {
      return res.status(403).json({
        success: false,
        error: "Admin access denied",
      });
    }

    req.admin = decodedToken;
    next();
  } catch (error) {
    console.error("Admin authentication error:", error.message);

    return res.status(401).json({
      success: false,
      error: "Invalid or expired authentication token",
    });
  }
};

/* =========================================
6. SERVER HEALTH CHECK
========================================= */

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Pure Enza API is running",
  });
});

app.get("/api/admin/check", requireAdmin, (req, res) => {
  res.json({
    success: true,
    message: "Admin authenticated successfully",
  });
});

/* =========================================
7. PRODUCT MANAGEMENT API
========================================= */

// PUBLIC: GET ACTIVE PRODUCTS
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
    })
      .select("-costPrice")
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      totalProducts: products.length,
      products,
    });
  } catch (error) {
    sendError(res, error, "Could not load products");
  }
});

// ADMIN: GET ALL PRODUCTS
app.get("/api/admin/products", requireAdmin, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      totalProducts: products.length,
      products,
    });
  } catch (error) {
    sendError(res, error, "Could not load products");
  }
});

// ADMIN: ADD PRODUCT
app.post("/api/admin/products", requireAdmin, async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      costPrice,
      originalPrice,
      stock,
      weight,
      image,
    } = req.body;

    if (
      !String(name || "").trim() ||
      !String(category || "").trim() ||
      !String(weight || "").trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      (costPrice !== undefined &&
        (!Number.isFinite(Number(costPrice)) || Number(costPrice) < 0)) ||
      (originalPrice !== undefined &&
        (!Number.isFinite(Number(originalPrice)) ||
          Number(originalPrice) < 0)) ||
      (stock !== undefined &&
        (!Number.isFinite(Number(stock)) || Number(stock) < 0))
    ) {
      return res.status(400).json({
        success: false,
        error: "পণ্যের তথ্য সঠিকভাবে পূরণ করুন।",
      });
    }

    const product = await Product.create({
      name: String(name).trim(),
      category: String(category).trim(),
      price: Number(price),
      costPrice: Number(costPrice || 0),
      originalPrice: Number(originalPrice || 0),
      stock: Number(stock || 0),
      weight: String(weight).trim(),
      image: image || "",
    });

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    sendError(res, error, "Could not add product");
  }
});

// ADMIN: UPDATE PRODUCT
app.put("/api/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid product ID",
      });
    }

    const allowedFields = [
      "name",
      "category",
      "price",
      "costPrice",
      "originalPrice",
      "stock",
      "weight",
      "image",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    for (const field of ["price", "costPrice", "originalPrice", "stock"]) {
      if (updates[field] !== undefined) {
        const value = Number(updates[field]);

        if (!Number.isFinite(value) || value < 0) {
          return res.status(400).json({
            success: false,
            error: `Invalid ${field}`,
          });
        }

        updates[field] = value;
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    sendError(res, error, "Could not update product");
  }
});

// ADMIN: DELETE PRODUCT
app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid product ID",
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    sendError(res, error, "Could not delete product");
  }
});

/* =========================================
8. CATEGORY MANAGEMENT API
========================================= */

// PUBLIC: GET ACTIVE CATEGORIES
app.get("/api/categories", async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
    })
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    sendError(res, error, "Could not load categories");
  }
});

// ADMIN: GET ALL CATEGORIES
app.get("/api/admin/categories", requireAdmin, async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    sendError(res, error, "Could not load categories");
  }
});

// ADMIN: ADD CATEGORY
app.post("/api/admin/categories", requireAdmin, async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        error: "Category name is required",
      });
    }

    const category = await Category.create({
      name,
      description: req.body.description || "",
    });

    res.status(201).json({
      success: true,
      message: "Category added successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "এই ক্যাটাগরি আগে থেকেই আছে।",
      });
    }

    sendError(res, error, "Could not add category");
  }
});

// ADMIN: UPDATE CATEGORY
app.put("/api/admin/categories/:id", requireAdmin, async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid category ID",
      });
    }

    const updates = {};

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();

      if (!name) {
        return res.status(400).json({
          success: false,
          error: "Category name is required",
        });
      }

      updates.name = name;
    }

    if (req.body.description !== undefined) {
      updates.description = String(req.body.description);
    }

    if (req.body.isActive !== undefined) {
      updates.isActive = Boolean(req.body.isActive);
    }

    const category = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: "Category not found",
      });
    }

    res.json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "এই ক্যাটাগরি আগে থেকেই আছে।",
      });
    }

    sendError(res, error, "Could not update category");
  }
});

// ADMIN: DELETE CATEGORY
app.delete("/api/admin/categories/:id", requireAdmin, async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid category ID",
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        error: "Category not found",
      });
    }

    const productUsingCategory = await Product.findOne({
      category: category.name,
    });

    if (productUsingCategory) {
      return res.status(409).json({
        success: false,
        error: "এই ক্যাটাগরিতে পণ্য আছে। আগে পণ্যের ক্যাটাগরি পরিবর্তন করুন।",
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    sendError(res, error, "Could not delete category");
  }
});

/* =========================================
9. CUSTOMER MANAGEMENT API
   Customer data is derived from orders.
========================================= */

// ADMIN: GET ALL CUSTOMERS
app.get("/api/admin/customers", requireAdmin, async (req, res) => {
  try {
    const customers = await Order.aggregate([
      {
        $sort: {
          createdAt: -1,
        },
      },
      {
        $group: {
          _id: "$phone",
          name: {
            $first: "$customerName",
          },
          phone: {
            $first: "$phone",
          },
          address: {
            $first: "$address",
          },
          totalOrders: {
            $sum: 1,
          },
          totalSpent: {
            $sum: {
              $cond: [{ $ne: ["$status", "Cancelled"] }, "$totalPrice", 0],
            },
          },
          lastOrderDate: {
            $max: "$createdAt",
          },
        },
      },
      {
        $sort: {
          lastOrderDate: -1,
        },
      },
    ]);

    res.json({
      success: true,
      totalCustomers: customers.length,
      customers,
    });
  } catch (error) {
    sendError(res, error, "Could not load customers");
  }
});

// ADMIN: GET CUSTOMER DETAILS
app.get("/api/admin/customers/:phone", requireAdmin, async (req, res) => {
  try {
    const phone = String(req.params.phone).trim();

    const orders = await Order.find({
      phone,
    })
      .sort({ createdAt: -1 })
      .lean();

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        error: "Customer not found",
      });
    }

    const validOrders = orders.filter((order) => order.status !== "Cancelled");

    const customer = {
      name: orders[0].customerName,
      phone: orders[0].phone,
      address: orders[0].address,
      totalOrders: orders.length,
      totalSpent: validOrders.reduce(
        (sum, order) => sum + Number(order.totalPrice || 0),
        0
      ),
      orders,
    };

    res.json({
      success: true,
      customer,
    });
  } catch (error) {
    sendError(res, error, "Could not load customer");
  }
});

/* =========================================
10. STOCK MANAGEMENT API
========================================= */

// ADMIN: GET STOCK SUMMARY
app.get("/api/admin/stock", requireAdmin, async (req, res) => {
  try {
    const dbProducts = await Product.find()
      .select("name category stock price weight image inStock")
      .sort({ name: 1 })
      .lean();

    const dbNames = new Set(dbProducts.map((p) => String(p.name || "").trim()));

    // কোডের ১২টি বিল্ট-ইন পণ্য (ডাটাবেসে একই নামের পণ্য থাকলে বাদ)
    const builtins = [...BUILTIN_PRICES.entries()]
      .filter(([, p]) => !dbNames.has(String(p.name).trim()))
      .map(([id, p]) => ({
        _id: `b-${id}`,
        builtin: true,
        name: p.name,
        category: p.category,
        price: p.price,
        weight: p.weight,
        image: p.image,
        stock: typeof p.qty === "number" ? p.qty : null,
        unitLabel: parseUnit(p.weight).label,
        packs: typeof p.qty === "number" ? Math.max(0, Math.floor(p.qty / parseUnit(p.weight).value + 1e-9)) : null,
        inStock: !p.outOfStock,
      }));

    const products = [
      ...builtins,
      ...dbProducts.map((p) => ({ ...p, inStock: p.inStock !== false })),
    ];

    const lowStock = dbProducts.filter(
      (product) => product.inStock !== false && Number(product.stock) <= 5
    );

    res.json({
      success: true,
      totalProducts: products.length,
      lowStockCount: lowStock.length,
      outOfStockCount: products.filter((p) => !p.inStock).length,
      products,
      lowStock,
    });
  } catch (error) {
    sendError(res, error, "Could not load stock");
  }
});

// ADMIN: পণ্য "স্টকে আছে / স্টক আউট" করা (কোডের বিল্ট-ইন পণ্য বা ডাটাবেসের পণ্য — দুটোই)
app.patch("/api/admin/stock/:productId/availability", requireAdmin, async (req, res) => {
  try {
    const { inStock } = req.body;
    if (typeof inStock !== "boolean") {
      return res.status(400).json({ success: false, error: "inStock সত্য/মিথ্যা হতে হবে" });
    }

    const key = String(req.params.productId);

    if (key.startsWith("b-")) {
      const id = key.slice(2);
      const item = BUILTIN_PRICES.get(id);
      if (!item) return res.status(404).json({ success: false, error: "Product not found" });

      await StoreFlag.findOneAndUpdate(
        { productKey: id },
        { productKey: id, inStock, autoOut: false },
        { upsert: true, new: true }
      );
      item.outOfStock = !inStock;
      return res.json({ success: true, id: key, inStock });
    }

    if (!validId(key)) {
      return res.status(400).json({ success: false, error: "Invalid product ID" });
    }

    const product = await Product.findByIdAndUpdate(key, { inStock }, { new: true });
    if (!product) return res.status(404).json({ success: false, error: "Product not found" });

    res.json({ success: true, id: key, inStock: product.inStock });
  } catch (error) {
    sendError(res, error, "Could not update availability");
  }
});

// PUBLIC: সাইট এখান থেকে বিল্ট-ইন পণ্যের স্টক-অবস্থা জানে
app.get("/api/store-flags", (req, res) => {
  const builtin = {};
  const left = {};
  for (const [id, p] of BUILTIN_PRICES.entries()) {
    builtin[id] = !p.outOfStock;
    if (typeof p.qty === "number") left[id] = Math.max(0, Math.floor(p.qty / parseUnit(p.weight).value + 1e-9));
  }
  res.set("Cache-Control", "no-store");
  res.json({ success: true, builtin, left });
});

// ADMIN: ADD / REMOVE / SET STOCK
app.patch("/api/admin/stock/:productId", requireAdmin, async (req, res) => {
  try {
    const { type, quantity, note = "" } = req.body;

    // কোডের বিল্ট-ইন পণ্য: মজুদ কেজি/লিটারে (ইতিহাস জমা হয় না)
    if (String(req.params.productId).startsWith("b-")) {
      const key = String(req.params.productId).slice(2);
      const base = BUILTIN_PRICES.get(key);
      if (!base) return res.status(404).json({ success: false, error: "Product not found" });

      const existing = await StoreFlag.findOne({ productKey: key }).lean();
      const prev = typeof existing?.qty === "number" ? existing.qty : null;
      const amount = Number(quantity);
      let next;

      if (type === "UNTRACK") {
        next = null;
      } else {
        if (!["IN", "OUT", "ADJUSTMENT"].includes(type) || !Number.isFinite(amount) || amount < 0 || (type !== "ADJUSTMENT" && amount === 0)) {
          return res.status(400).json({ success: false, error: "পরিমাণ ঠিক নেই" });
        }
        if (type === "ADJUSTMENT") next = amount;
        else if (prev === null) return res.status(400).json({ success: false, error: "আগে \"মোট ঠিক করুন\" দিয়ে মজুদ সেট করুন।" });
        else if (type === "IN") next = prev + amount;
        else {
          if (amount > prev) return res.status(400).json({ success: false, error: "পর্যাপ্ত স্টক নেই।" });
          next = prev - amount;
        }
      }

      const update = { productKey: key, qty: next };
      if (next !== null && next <= 0) {
        update.inStock = false;
        update.autoOut = true;
      } else if (next !== null && next > 0 && (existing?.autoOut || existing?.inStock === false)) {
        // মজুদ বসালে স্টক আউট অবস্থা থেকে নিজে থেকে চালু হয়
        update.inStock = true;
        update.autoOut = false;
      }

      const saved = await StoreFlag.findOneAndUpdate({ productKey: key }, update, { upsert: true, new: true });
      base.qty = typeof saved.qty === "number" ? saved.qty : null;
      base.outOfStock = !saved.inStock;

      return res.json({ success: true, message: "Stock updated successfully", qty: base.qty, inStock: saved.inStock });
    }

    if (!validId(req.params.productId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid product ID",
      });
    }

    if (
      !["IN", "OUT", "ADJUSTMENT"].includes(type) ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid stock movement details",
      });
    }

    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    const previousStock = Number(product.stock || 0);
    const amount = Number(quantity);

    let newStock = previousStock;

    if (type === "IN") {
      newStock += amount;
    }

    if (type === "OUT") {
      if (amount > previousStock) {
        return res.status(400).json({
          success: false,
          error: "পর্যাপ্ত স্টক নেই।",
        });
      }

      newStock -= amount;
    }

    if (type === "ADJUSTMENT") {
      newStock = amount;
    }

    product.stock = newStock;
    await product.save();

    const movement = await StockMovement.create({
      productId: product._id,
      productName: product.name,
      type,
      quantity: amount,
      previousStock,
      newStock,
      note: String(note).slice(0, 500),
      createdBy: req.admin.uid,
    });

    res.json({
      success: true,
      message: "Stock updated successfully",
      product,
      movement,
    });
  } catch (error) {
    sendError(res, error, "Could not update stock");
  }
});

// ADMIN: STOCK HISTORY
app.get("/api/admin/stock/history", requireAdmin, async (req, res) => {
  try {
    const history = await StockMovement.find()
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    sendError(res, error, "Could not load stock history");
  }
});

/* =========================================
11. CUSTOMER ORDER CONFIRMATION API
========================================= */


/* ---- অর্ডারের দাম সার্ভারে যাচাই ----
   ব্রাউজার থেকে আসা দাম বিশ্বাস করা হয় না: প্রতিটি পণ্যের আসল দাম সার্ভার নিজে বের করে মেলায়।
   বিল্ট-ইন পণ্য: কোডের তালিকা। পণ্য-ম্যানেজারে যোগ করা পণ্য: ডেটাবেস। */
const BUILTIN_PRICES = loadBuiltinPrices();

// "১ কেজি" → {value: 1, label: "কেজি"}, "৫০০ গ্রাম" → {value: 0.5, label: "কেজি"}, "১ লিটার"/"৫০০ মিলি" → লিটার
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
function parseUnit(weight) {
  const text = String(weight || "").replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
  const num = Number((text.match(/[\d.]+/) || ["1"])[0]) || 1;
  if (/মিলি|ml/i.test(text)) return { value: num / 1000, label: "লিটার" };
  if (/লিটার|litre|liter/i.test(text)) return { value: num, label: "লিটার" };
  if (/গ্রাম|gm|gram/i.test(text)) return { value: num / 1000, label: "কেজি" };
  return { value: num, label: "কেজি" };
}

// প্রথমবার চালুর মজুদ (কেজি/লিটার): সরিষার তেল ৪০, মহিষের দুধের ঘি ২০। এরপর অ্যাডমিন থেকেই বদলাবে।
const INITIAL_QTY = { 5: 40, 9: 20 };

async function applyStoreFlags() {
  try {
    for (const [key, qty] of Object.entries(INITIAL_QTY)) {
      try {
        await StoreFlag.updateOne(
          { productKey: key, qty: { $exists: false } },
          { $set: { qty, inStock: true, autoOut: false } },
          { upsert: true }
        );
      } catch (error) {
        if (error?.code !== 11000) throw error; // আগে থেকেই সেট করা আছে
      }
    }

    const flags = await StoreFlag.find().lean();
    for (const flag of flags) {
      const item = BUILTIN_PRICES.get(flag.productKey);
      if (!item) continue;
      item.qty = typeof flag.qty === "number" ? flag.qty : null;
      item.outOfStock = !flag.inStock;
    }
  } catch (error) {
    console.warn("Store flags could not be loaded:", error.message);
  }
}
if (mongoose.connection.readyState === 1) applyStoreFlags();
else mongoose.connection.once("open", applyStoreFlags);

// অর্ডার এলে মজুদ কমায়। পর্যাপ্ত না থাকলে আগের কমানো ফিরিয়ে দিয়ে ত্রুটি দেয়।
async function reserveStock(items) {
  const done = [];
  for (const it of items) {
    const base = BUILTIN_PRICES.get(String(it.id));
    if (!base) continue;
    const need = parseUnit(base.weight).value * Number(it.quantity);

    const doc = await StoreFlag.findOneAndUpdate(
      { productKey: String(it.id), qty: { $gte: need } },
      { $inc: { qty: -need } },
      { new: true }
    );

    if (!doc) {
      const current = await StoreFlag.findOne({ productKey: String(it.id) }).lean();
      if (current && typeof current.qty === "number") {
        await releaseStock(done);
        const unit = parseUnit(base.weight);
        const packs = Math.max(0, Math.floor(current.qty / unit.value + 1e-9));
        return {
          error: packs > 0
            ? `"${base.name}" এখন মাত্র ${packs}টি আছে। পরিমাণ কমিয়ে আবার চেষ্টা করুন।`
            : `"${base.name}" এখন স্টক আউট। ব্যাগ থেকে সরিয়ে আবার চেষ্টা করুন।`,
        };
      }
      continue; // মজুদ গণনা হচ্ছে না — আটকানো হবে না
    }

    done.push({ id: it.id, quantity: it.quantity });
    base.qty = doc.qty;
    if (doc.qty <= 1e-9) {
      await StoreFlag.updateOne({ productKey: String(it.id) }, { inStock: false, autoOut: true });
      base.outOfStock = true;
    }
  }
  return { ok: true, done };
}

async function releaseStock(items) {
  for (const it of items) {
    const base = BUILTIN_PRICES.get(String(it.id));
    if (!base) continue;
    const back = parseUnit(base.weight).value * Number(it.quantity);
    const doc = await StoreFlag.findOneAndUpdate(
      { productKey: String(it.id), qty: { $ne: null } },
      { $inc: { qty: back } },
      { new: true }
    );
    if (!doc) continue;
    base.qty = doc.qty;
    if (doc.autoOut && doc.qty > 0) {
      await StoreFlag.updateOne({ productKey: String(it.id) }, { inStock: true, autoOut: false });
      base.outOfStock = false;
    }
  }
}
const ORDER_DELIVERY_CHARGE = 60;

const priceCheckError = (message) => ({ error: message });

async function verifyCartItems(cartItems) {
  if (cartItems.length > 50) return priceCheckError("অর্ডারে অনেক বেশি পণ্য আছে।");

  const verified = [];
  let productsTotal = 0;

  for (const item of cartItems) {
    const quantity = Number(item?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return priceCheckError("পণ্যের পরিমাণ ঠিক নেই। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
    }

    const id = String(item?.id ?? "");
    let trusted = null;

    if (id.startsWith("db-")) {
      const dbId = id.slice(3);
      if (!validId(dbId)) return priceCheckError("একটি পণ্য খুঁজে পাওয়া যায়নি। পেজ রিফ্রেশ করুন।");
      const found = await Product.findById(dbId).select("name price inStock");
      if (!found) return priceCheckError("একটি পণ্য আর পাওয়া যাচ্ছে না। পেজ রিফ্রেশ করে আবার অর্ডার করুন।");
      if (found.inStock === false) return priceCheckError(`"${found.name}" এখন স্টক আউট। ব্যাগ থেকে সরিয়ে আবার চেষ্টা করুন।`);
      trusted = { name: found.name, price: Number(found.price) };
    } else if (BUILTIN_PRICES.size > 0) {
      trusted = BUILTIN_PRICES.get(id) || null;
      if (!trusted) return priceCheckError("একটি পণ্য খুঁজে পাওয়া যায়নি। পেজ রিফ্রেশ করুন।");
      if (trusted.outOfStock) return priceCheckError(`"${trusted.name}" এখন স্টক আউট। ব্যাগ থেকে সরিয়ে আবার চেষ্টা করুন।`);
    } else {
      // দামের তালিকা লোড না হলে অর্ডার আটকানো হবে না (দোকান চালু থাকাটা জরুরি), শুধু সতর্কবার্তা থাকবে।
      console.warn("Built-in price table empty — price check skipped for item", id);
      trusted = { name: String(item?.name || ""), price: Number(item?.price) };
    }

    if (!Number.isFinite(trusted.price) || trusted.price < 0) {
      return priceCheckError("পণ্যের দাম যাচাই করা যায়নি। আবার চেষ্টা করুন।");
    }

    if (Number(item?.price) !== trusted.price) {
      return priceCheckError("পণ্যের দাম আপডেট হয়েছে। পেজ রিফ্রেশ করে আবার অর্ডার করুন।");
    }

    productsTotal += trusted.price * quantity;
    verified.push({ id, name: trusted.name, quantity, price: trusted.price, weight: item?.weight, image: item?.image });
  }

  return { items: verified, productsTotal };
}


/* ---- নতুন অর্ডার এলে Telegram গ্রুপে বার্তা ----
   Render-এ TELEGRAM_BOT_TOKEN ও TELEGRAM_CHAT_ID সেট করা থাকলে চালু হয়; না থাকলে কিছুই করে না।
   বার্তা পাঠাতে ব্যর্থ হলেও অর্ডার আটকায় না (অর্ডার আগেই সেভ হয়ে যায়)। */
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";

const buildTelegramOrderText = (order) => {
  const code = String(order._id).slice(-6).toUpperCase();
  const lines = (order.cartItems || []).map(
    (item) => `• ${item.name} × ${item.quantity} = ৳${Number(item.price) * Number(item.quantity)}`
  );
  const when = new Date(order.createdAt || Date.now()).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    hour12: true,
  });

  return [
    `🛒 নতুন অর্ডার #${code}${order.source === "facebook" ? " (Facebook Messenger থেকে)" : ""}`,
    "",
    `👤 ${order.customerName}`,
    `📞 ${order.phone}`,
    `📍 ${order.address}`,
    "",
    ...lines,
    "",
    `ডেলিভারি: ৳${ORDER_DELIVERY_CHARGE}`,
    `💰 মোট: ৳${order.totalPrice} (ক্যাশ অন ডেলিভারি)`,
    "",
    `🕒 ${when}`,
    "ফোন করে কনফার্ম করুন। অ্যাডমিন: https://pureenza.com/admin",
  ].join("\n");
};

async function sendTelegram(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      console.warn("Telegram notify failed:", response.status, await response.text().catch(() => ""));
    }
  } catch (error) {
    console.warn("Telegram notify error:", error.message);
  }
}

const notifyTelegramOrder = (order) => sendTelegram(buildTelegramOrderText(order));

app.post("/api/orders/confirm", async (req, res) => {
  try {
    const { customerName, phone, address, cartItems, totalPrice } = req.body;

    if (
      !String(customerName || "").trim() ||
      !String(phone || "").trim() ||
      !String(address || "").trim() ||
      !Array.isArray(cartItems) ||
      cartItems.length === 0 ||
      !Number.isFinite(Number(totalPrice)) ||
      Number(totalPrice) <= 0
    ) {
      return res.status(400).json({
        success: false,
        error: "Missing or invalid order details",
      });
    }

    const checked = await verifyCartItems(cartItems);

    if (checked.error) {
      return res.status(409).json({ success: false, error: checked.error });
    }

    const expectedTotal = checked.productsTotal + ORDER_DELIVERY_CHARGE;

    if (Number(totalPrice) !== expectedTotal) {
      return res.status(409).json({
        success: false,
        error: "মোট দাম মেলেনি। পেজ রিফ্রেশ করে আবার অর্ডার করুন।",
      });
    }

    const signedIn = await readCustomer(req);

    const reserved = await reserveStock(checked.items);
    if (reserved.error) {
      return res.status(409).json({ success: false, error: reserved.error });
    }

    let newOrder;
    try {
      newOrder = await Order.create({
      uid: signedIn?.uid || "",
      email: signedIn?.email || "",
      customerName: String(customerName).trim(),
      phone: String(phone).replace(/[\s-]/g, ""),
      address: String(address).trim(),
      cartItems: checked.items,
      totalPrice: expectedTotal,
      status: "Confirmed",
      statusHistory: [
        {
          status: "Confirmed",
          note: "Order placed by customer",
          updatedAt: new Date(),
        },
      ],
    });
    } catch (error) {
      await releaseStock(reserved.done);
      throw error;
    }

    // অপেক্ষা না করে পাঠানো হয়, যাতে গ্রাহকের রিসিপ্ট দেরি না হয়
    notifyTelegramOrder(newOrder);

    res.status(201).json({
      success: true,
      message: "Order confirmed successfully",
      orderId: newOrder._id,
    });
  } catch (error) {
    sendError(res, error, "Order could not be processed");
  }
});

/* ---- গ্রাহকের নিজের অর্ডার দেখা (লগইন ছাড়াই) ----
   ঠিকানা/ফোন কখনো ফেরত দেওয়া হয় না। অর্ডার দেখতে হলে হয় অর্ডারের গোপন id লাগে,
   নয়তো ফোন নম্বর + অর্ডার নম্বর (৬ অক্ষর) দুটোই মিলতে হয়। */
const publicOrder = (order) => ({
  id: String(order._id),
  code: String(order._id).slice(-6).toUpperCase(),
  status: order.status,
  createdAt: order.createdAt,
  totalPrice: order.totalPrice,
  items: (order.cartItems || []).map((item) => ({
    name: item.name,
    quantity: item.quantity,
    price: item.price,
  })),
  timeline: (order.statusHistory || []).map((entry) => ({
    status: entry.status,
    updatedAt: entry.updatedAt,
  })),
});

app.post("/api/orders/status", async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
    const valid = ids.filter((id) => typeof id === "string" && validId(id)).slice(0, 20);
    if (valid.length === 0) return res.json({ success: true, orders: [] });
    const orders = await Order.find({ _id: { $in: valid } }).sort({ createdAt: -1 });
    res.json({ success: true, orders: orders.map(publicOrder) });
  } catch (error) {
    sendError(res, error, "Could not load order status");
  }
});

app.post("/api/orders/track", async (req, res) => {
  try {
    const digits = String(req.body.phone || "").replace(/\D/g, "").slice(-10);
    const code = String(req.body.code || "").replace(/^#/, "").trim().toUpperCase();
    if (digits.length < 10 || code.length !== 6) {
      return res.status(400).json({ success: false, error: "Phone and order number required" });
    }
    // সংরক্ষিত নম্বরে স্পেস/ড্যাশ থাকলেও মেলাতে প্রতি অঙ্কের মাঝে ঐচ্ছিক ফাঁক ধরা হয়
    const pattern = digits.split("").join("[\\s-]*") + "$";
    const orders = await Order.find({ phone: { $regex: pattern } })
      .sort({ createdAt: -1 })
      .limit(50);
    const match = orders.find((o) => String(o._id).slice(-6).toUpperCase() === code);
    if (!match) return res.status(404).json({ success: false, error: "Order not found" });
    res.json({ success: true, order: publicOrder(match) });
  } catch (error) {
    sendError(res, error, "Could not track order");
  }
});

/* ---- গ্রাহকের অ্যাকাউন্ট (Google দিয়ে সাইন ইন) ---- */

const publicCustomer = (customer) => ({
  uid: customer.uid,
  email: customer.email,
  name: customer.name,
  phone: customer.phone,
  address: customer.address,
});

// প্রোফাইল আনা (প্রথমবার হলে নতুন অ্যাকাউন্ট তৈরি হয়)
app.get("/api/customer/me", requireCustomer, async (req, res) => {
  try {
    const { uid, email, name } = req.customer;
    const customer = await Customer.findOneAndUpdate(
      { uid },
      { $setOnInsert: { uid, email: email || "", name: name || "" } },
      { upsert: true, new: true }
    );
    res.json({ success: true, customer: publicCustomer(customer) });
  } catch (error) {
    sendError(res, error, "Could not load account");
  }
});

app.put("/api/customer/me", requireCustomer, async (req, res) => {
  try {
    const clean = (value, max) => String(value ?? "").trim().slice(0, max);
    const customer = await Customer.findOneAndUpdate(
      { uid: req.customer.uid },
      {
        $set: {
          name: clean(req.body.name, 80),
          phone: clean(req.body.phone, 20).replace(/[\s-]/g, ""),
          address: clean(req.body.address, 300),
          email: req.customer.email || "",
        },
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, customer: publicCustomer(customer) });
  } catch (error) {
    sendError(res, error, "Could not save account");
  }
});

// অ্যাকাউন্ট ডিলিট: প্রোফাইল ও লগইন মুছে যায়। অর্ডারের রেকর্ড (ডেলিভারি/হিসাবের জন্য) থাকে, কিন্তু অ্যাকাউন্ট থেকে বিচ্ছিন্ন হয়।
app.delete("/api/customer/me", requireCustomer, async (req, res) => {
  try {
    const { uid } = req.customer;
    if (process.env.ADMIN_UID && uid === process.env.ADMIN_UID) {
      return res.status(403).json({ success: false, error: "Admin account cannot be deleted here" });
    }
    await Customer.deleteOne({ uid });
    await Order.updateMany({ uid }, { $set: { uid: "", email: "" } });
    try {
      await auth.deleteUser(uid);
    } catch (error) {
      // Firebase-এ আগেই মুছে গেলে বা সাময়িক ত্রুটিতে বাকি কাজ থামাই না
      console.error("Firebase deleteUser failed:", error.message);
    }
    res.json({ success: true });
  } catch (error) {
    sendError(res, error, "Could not delete account");
  }
});

// অ্যাকাউন্টের সব অর্ডার (যে ফোন/ব্রাউজার থেকেই করা হোক)
app.get("/api/customer/orders", requireCustomer, async (req, res) => {
  try {
    const orders = await Order.find({ uid: req.customer.uid })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json({ success: true, orders: orders.map(publicOrder) });
  } catch (error) {
    sendError(res, error, "Could not load orders");
  }
});

// সাইন ইনের আগে এই ফোনে করা অর্ডারগুলো অ্যাকাউন্টে জুড়ে দেওয়া
app.post("/api/customer/claim", requireCustomer, async (req, res) => {
  try {
    const ids = (Array.isArray(req.body.ids) ? req.body.ids : [])
      .filter((id) => typeof id === "string" && validId(id))
      .slice(0, 20);
    if (ids.length) {
      await Order.updateMany(
        { _id: { $in: ids }, $or: [{ uid: "" }, { uid: { $exists: false } }] },
        { $set: { uid: req.customer.uid, email: req.customer.email || "" } }
      );
    }
    res.json({ success: true });
  } catch (error) {
    sendError(res, error, "Could not link orders");
  }
});

/* =========================================
12. ADMIN ORDER MANAGEMENT API
========================================= */

// GET ALL ORDERS
app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    sendError(res, error, "Could not load orders");
  }
});

// GET SINGLE ORDER
app.get("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID",
      });
    }

    const order = await Order.findById(req.params.id).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    sendError(res, error, "Could not load order");
  }
});

// UPDATE ORDER STATUS
app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const { status, note = "" } = req.body;

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: "Order not found",
      });
    }

    const wasCancelled = order.status === "Cancelled";

    order.status = status;
    order.statusHistory.push({
      status,
      note: String(note).slice(0, 500),
      updatedAt: new Date(),
    });

    await order.save();

    // অর্ডার বাতিল হলে মজুদ ফেরত যায়
    if (status === "Cancelled" && !wasCancelled) {
      await releaseStock(order.cartItems || []);
    }

    res.json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    sendError(res, error, "Could not update order status");
  }
});

/* =========================================
13. SALES REPORT API
========================================= */

app.get("/api/admin/sales-report", requireAdmin, async (req, res) => {
  try {
    const range = getDateRange(req.query.from, req.query.to);

    if (!range) {
      return res.status(400).json({
        success: false,
        error: "Invalid date range",
      });
    }

    const deliveredOrders = await Order.find({
      status: { $ne: "Cancelled" },
      createdAt: {
        $gte: range.start,
        $lte: range.end,
      },
    }).lean();

    const totalSales = deliveredOrders.reduce(
      (sum, order) => sum + Number(order.totalPrice || 0),
      0
    );

    const totalOrders = deliveredOrders.length;
    const deliveredOnly = deliveredOrders.filter((o) => o.status === "Delivered");
    const deliveredSales = deliveredOnly.reduce(
      (sum, order) => sum + Number(order.totalPrice || 0),
      0
    );
    const statusCounts = await Order.aggregate([
      { $match: { createdAt: { $gte: range.start, $lte: range.end } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    let knownCost = 0;
    let costDataComplete = true;

    for (const order of deliveredOrders) {
      for (const item of order.cartItems || []) {
        const quantity = Number(item.quantity ?? item.qty ?? 1);
        const cost = item.costPriceSnapshot;

        if (
          cost === undefined ||
          cost === null ||
          !Number.isFinite(Number(cost))
        ) {
          costDataComplete = false;
          continue;
        }

        knownCost += Number(cost) * quantity;
      }
    }

    const grossProfit = costDataComplete ? totalSales - knownCost : null;

    const dailySales = await Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" },
          createdAt: {
            $gte: range.start,
            $lte: range.end,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: "Asia/Dhaka",
            },
          },
          sales: {
            $sum: "$totalPrice",
          },
          orders: {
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

    res.json({
      success: true,
      report: {
        totalSales,
        totalOrders,
        deliveredSales,
        deliveredOrders: deliveredOnly.length,
        statusCounts: Object.fromEntries(statusCounts.map((x) => [x._id, x.count])),
        averageOrderValue: totalOrders > 0 ? totalSales / totalOrders : 0,
        grossProfit,
        profitAvailable: costDataComplete,
        profitMessage: costDataComplete
          ? "সংরক্ষিত ক্রয়মূল্য অনুযায়ী Gross Profit"
          : "কিছু অর্ডারে ক্রয়মূল্যের তথ্য নেই। প্রকৃত লাভ নির্ধারণ করা যাচ্ছে না।",
        dailySales,
        from: range.start,
        to: range.end,
      },
    });
  } catch (error) {
    sendError(res, error, "Could not generate sales report");
  }
});

/* =========================================
14. WALLET / SALES SUMMARY API
========================================= */

app.get("/api/developer/wallet", requireAdmin, async (req, res) => {
  try {
    const result = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: {
            $sum: 1,
          },
          cancelledOrders: {
            $sum: {
              $cond: [{ $eq: ["$status", "Cancelled"] }, 1, 0],
            },
          },
          deliveredOrders: {
            $sum: {
              $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0],
            },
          },
          totalSales: {
            $sum: {
              $cond: [{ $eq: ["$status", "Delivered"] }, "$totalPrice", 0],
            },
          },
        },
      },
    ]);

    const summary = result[0] || {
      totalOrders: 0,
      cancelledOrders: 0,
      deliveredOrders: 0,
      totalSales: 0,
    };

    res.json({
      success: true,
      wallet: {
        totalOrders: summary.totalOrders,
        cancelledOrders: summary.cancelledOrders,
        deliveredOrders: summary.deliveredOrders,
        totalBalance: summary.totalSales,
        totalSales: summary.totalSales,
        note: "এটি Delivered অর্ডারের মোট বিক্রয়। এটি Net Profit বা Developer Income নয়।",
      },
    });
  } catch (error) {
    sendError(res, error, "Could not load sales summary");
  }
});

/* =========================================
14b. FACEBOOK পেজ সহকারী (Messenger AI + পোস্ট)
========================================= */

registerFacebookRoutes(app, {
  mongoose,
  requireAdmin,
  Product,
  Order,
  verifyCartItems,
  BUILTIN_PRICES,
  ORDER_DELIVERY_CHARGE,
  notifyTelegramOrder,
  sendTelegram,
});

/* =========================================
15. SERVER START
========================================= */

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
