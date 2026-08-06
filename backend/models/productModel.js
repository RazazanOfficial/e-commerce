//? 🔵 Required Modules
const mongoose = require("mongoose");
const { Schema } = mongoose;
const { ObjectId } = Schema.Types;


//* 🟢 Activation Helpers
function requiredIfActive() {
  return this.status === "ACTIVE";
}


//* 🟢 Option Catalog Schema
const OptionCatalogSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    code: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    values: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);


//* 🟢 Product Sub Schemas
const AttributeSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    pinToHero: { type: Boolean, default: false },
  },
  { _id: false }
);

const TechSpecItemSchema = new Schema(
  {
    k: { type: String, required: true, trim: true },
    v: { type: String, required: true, trim: true },
  },
  { _id: false }
);
const TechSpecSectionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    items: { type: [TechSpecItemSchema], default: [] },
  },
  { _id: false }
);

const ProductSpecificationSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 120 },
    valueType: {
      type: String,
      enum: ["text", "boolean"],
      default: "text",
    },
    textValue: { type: String, trim: true, maxlength: 500, default: "" },
    booleanValue: { type: Boolean, default: false },
    order: { type: Number, min: 0, default: 0, validate: { validator: (value) => value == null || Number.isInteger(value) } },
  },
  { _id: false }
);

const ProductReviewSchema = new Schema(
  {
    content: { type: Schema.Types.Mixed, default: () => ({ type: "doc", content: [] }) },
    plainText: { type: String, default: "", maxlength: 120000 },
    schemaVersion: { type: Number, default: 1, min: 1 },
  },
  { _id: false }
);


const MediaImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, required: true, maxlength: 120, trim: true },
    isPrimary: { type: Boolean, default: false },
    variants: { thumb: String, md: String, lg: String },
  },
  { _id: false }
);

const MediaVideoSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    poster: String,
    durationSec: Number,
    title: String,
    variants: { "360p": String, "720p": String },
  },
  { _id: false }
);


const UnifiedMediaSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["image", "video", "gif", "embed"],
      required: true,
      trim: true,
      lowercase: true,
    },

    key: { type: String, trim: true },

    url: { type: String, trim: true },

    posterKey: { type: String, trim: true },
    posterUrl: { type: String, trim: true },

    alt: { type: String, trim: true, maxlength: 120 },

    isPrimary: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const ProductTitleImageSchema = new Schema(
  {
    main: { type: UnifiedMediaSchema, default: undefined },
    second: { type: UnifiedMediaSchema, default: undefined },
  },
  { _id: false }
);


//* 🟢 Validation Helpers
const isIntOrUndef = (v) => v == null || Number.isInteger(v);

const DiscountSchema = new Schema(
  {
    isActive: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ["DISCOUNT", "SPECIAL"],
      default: "DISCOUNT",
    },
    mode: {
      type: String,
      enum: ["PRICE", "PERCENT"],
      default: "PRICE",
    },
    value: { type: Number, min: 0 },
    finalPrice: { type: Number, min: 0, validate: { validator: isIntOrUndef } },
    percent: { type: Number, min: 0, max: 100 },
  },
  { _id: false }
);


const FaqSchema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 140 },
    answerHtml: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0, min: 0, validate: { validator: isIntOrUndef } },
  },
  { _id: true, timestamps: false }
);


const VariantSchema = new Schema(
  {
    variantKey: { type: String, required: true, index: true },
    optionValues: { type: Schema.Types.Mixed, default: {} },

    price: { type: Number, min: 0, validate: { validator: isIntOrUndef } },
    compareAt: {
      type: Number,
      min: 0,
      validate: [
        { validator: isIntOrUndef },
        {
          validator: function (v) {
            if (v == null || this.price == null) return true;
            return v >= this.price;
          },
          message: "compareAt باید بزرگ‌تر یا مساوی price باشد",
        },
      ],
    },
    cost: { type: Number, min: 0, validate: { validator: isIntOrUndef } },

    inventory: {
      manage: { type: Boolean, default: true },
      qty: {
        type: Number,
        default: 0,
        min: 0,
        validate: { validator: isIntOrUndef },
      },
    },
    stockStatus: {
      type: String,
      enum: ["IN_STOCK", "OUT_OF_STOCK", "PREORDER"],
      default: "IN_STOCK",
    },

    images: [MediaImageSchema],
  },
  { _id: true, timestamps: false }
);


//* 🟢 Product Schema
const ProductSchema = new Schema(
  {
    title: { type: String, required: requiredIfActive, maxlength: 120, trim: true },
    slug: {
      type: String,
      required: requiredIfActive,
      lowercase: true,
      trim: true,
      validate: {
        validator(value) {
          if (!value) return this.status !== "ACTIVE";
          return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value));
        },
        message: "اسلاگ محصول نامعتبر است",
      },
    },
    overviewHtml: { type: String, default: "" },

    specifications: { type: [ProductSpecificationSchema], default: [] },
    expertReview: { type: ProductReviewSchema, default: () => ({}) },

    categoryId: {
      type: ObjectId,
      ref: "Category",
      required: requiredIfActive,
      index: true,
    },
    brandId: { type: ObjectId, ref: "Brand" },
    tags: [{ type: String, lowercase: true, trim: true }],

    status: {
      type: String,
      enum: ["DRAFT", "ACTIVE", "ARCHIVED"],
      default: "DRAFT",
      index: true,
    },
    visible: { type: Boolean, default: true, index: true },

    price: {
      type: Number,
      required: requiredIfActive,
      min: 0,
      validate: { validator: Number.isInteger },
    },
    currency: { type: String, required: requiredIfActive, trim: true, uppercase: true },
    compareAt: {
      type: Number,
      min: 0,
      validate: [
        { validator: isIntOrUndef },
        {
          validator: function (v) {
            if (v == null || this.price == null) return true;
            return v >= this.price;
          },
          message: "compareAt باید بزرگ‌تر یا مساوی price باشد",
        },
      ],
    },
    cost: {
      type: Number,
      min: 0,
      select: false,
      validate: { validator: isIntOrUndef },
    },

    discount: { type: DiscountSchema, default: () => ({ isActive: false }) },

    inventory: {
      manage: { type: Boolean, default: true },
      qty: {
        type: Number,
        min: 0,
        default: 0,
        validate: { validator: isIntOrUndef },
      },
    },
    stockStatus: {
      type: String,
      enum: ["IN_STOCK", "OUT_OF_STOCK", "PREORDER"],
      default: "IN_STOCK",
    },
    lowStockThreshold: {
      type: Number,
      min: 0,
      validate: { validator: isIntOrUndef },
    },

    publishAt: { type: Date },
    allowBackorder: { type: Boolean, default: false },
    restockNotifyEnabled: { type: Boolean, default: true },

    hasVariants: { type: Boolean, default: false },
    options: [
      {
        name: { type: String, trim: true },
        values: [{ type: String, trim: true }],
      },
    ],
    variants: [VariantSchema],

    doubleTitleImage: { type: Boolean, default: false },
    titleImage: { type: ProductTitleImageSchema, default: undefined },

    media: {
      type: [UnifiedMediaSchema],
      default: undefined,
      validate: {
        validator(arr) {
          if (arr == null) return true;
          if (!Array.isArray(arr)) return false;
          if (arr.length === 0) return true;


          return arr.every((m) => m && (m.key || m.url));
        },
        message: "ساختار media محصول نامعتبر است",
      },
    },

    images: {
      type: [MediaImageSchema],
      validate: {
        validator(arr) {
          const hasMedia =
            Array.isArray(this.media) && this.media.length > 0;
          const hasTitleImage =
            this.titleImage && this.titleImage.main && (this.titleImage.main.key || this.titleImage.main.url);


          if (this.status !== "ACTIVE") {
            if (arr == null) return true;
            if (!Array.isArray(arr)) return false;
            if (arr.length === 0) return true;
            return arr.filter((i) => i && i.isPrimary === true).length === 1;
          }


          if (hasTitleImage || hasMedia) {
            if (arr == null) return true;
            if (!Array.isArray(arr)) return false;
            if (arr.length === 0) return true;
            return arr.filter((i) => i && i.isPrimary === true).length === 1;
          }


          if (!Array.isArray(arr) || arr.length === 0) return false;
          return arr.filter((i) => i && i.isPrimary === true).length === 1;
        },
        message:
          "برای محصول فعال، حداقل یک تصویر (یا media) و دقیقاً یک تصویر اصلی لازم است",
      },
    },
    videos: [MediaVideoSchema],

    attributes: [AttributeSchema],
    techSpecs: { type: [TechSpecSectionSchema], default: [] },
    faqs: { type: [FaqSchema], default: [] },

    seo: {
      title: { type: String, maxlength: 60, trim: true },
      description: { type: String, maxlength: 160, trim: true },
      canonicalUrl: { type: String, trim: true },
      shareImage: { type: UnifiedMediaSchema, default: undefined },
    },

    shipping: {
      weight: { type: Number, min: 0 },
      dimensions: {
        length: { type: Number, min: 0 },
        width: { type: Number, min: 0 },
        height: { type: Number, min: 0 },
      },
    },

    warranty: { type: String },

    returnPolicy: {
      mode: { type: String, enum: ["TEMPLATE", "CUSTOM"], default: "TEMPLATE" },
      templateId: { type: ObjectId, ref: "ReturnPolicyTemplate" },
      body: { type: String },
    },
    handlingTime: {
      mode: { type: String, enum: ["TEMPLATE", "CUSTOM"], default: "TEMPLATE" },
      templateId: { type: ObjectId, ref: "HandlingTimeTemplate" },
      body: { type: String },
    },

    related: {
      manualIds: [{ type: ObjectId, ref: "Product" }],
      matchByTags: { type: Boolean, default: true },
      adminOnlySimilarTags: [{ type: String, lowercase: true, trim: true }],
    },

    breadcrumbsCache: [{ title: String, slug: String }],
  },
  { timestamps: true }
);


//* 🟢 Product Hooks
const hasMediaRef = (item) => !!(item && (item.key || item.url));

ProductSchema.pre("validate", function () {

  if (!this.titleImage) this.titleImage = {};

  if (!this.doubleTitleImage && this.titleImage) {
    this.titleImage.second = undefined;
  }

  if (this.status === "ACTIVE") {
    if (!hasMediaRef(this.titleImage?.main)) {
      this.invalidate("titleImage.main", "برای محصول فعال، تصویر اصلی کارت محصول الزامی است");
    }
    if (this.doubleTitleImage && !hasMediaRef(this.titleImage?.second)) {
      this.invalidate("titleImage.second", "برای محصول فعال با تصویر دوم، انتخاب تصویر دوم الزامی است");
    }
  }

  if (this.status !== "ACTIVE") {
    this.visible = false;

    if (!this.slug || !String(this.slug).trim()) {
      this.slug = `draft-${this._id.toString()}`;
    }
  }


  const inv = this.inventory || {};
  const inStock =
    inv.manage === false || (Number.isInteger(inv.qty) ? inv.qty : 0) > 0;
  if (!this.allowBackorder)
    this.stockStatus = inStock ? "IN_STOCK" : "OUT_OF_STOCK";

  if (Array.isArray(this.variants) && this.variants.length) {
    const keys = this.variants.map((v) => v && v.variantKey).filter(Boolean);
    if (new Set(keys).size !== keys.length) {
      this.invalidate("variants", "variantKey تکراری است");
    }
    if (!this.allowBackorder) {
      for (const v of this.variants) {
        if (!v) continue;
        const vinv = v.inventory || {};
        const vInStock =
          vinv.manage === false ||
          (Number.isInteger(vinv.qty) ? vinv.qty : 0) > 0;
        v.stockStatus = vInStock ? "IN_STOCK" : "OUT_OF_STOCK";
      }
    }
  }

});


//* 🟢 Product Indexes
ProductSchema.index(
  { slug: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);
ProductSchema.index({ status: 1, visible: 1, categoryId: 1 });
ProductSchema.index({ categoryId: 1, status: 1, visible: 1, price: 1 });
ProductSchema.index({ publishAt: 1, status: 1, visible: 1 });
ProductSchema.index({ tags: 1 });
ProductSchema.index(
  {
    title: "text",
    "expertReview.plainText": "text",
    "specifications.label": "text",
    "specifications.textValue": "text",
    "attributes.key": "text",
    "attributes.value": "text",
  },
  {
    name: "product_search_text",
    weights: { title: 5, "expertReview.plainText": 3, "specifications.label": 2 },
  }
);


//* 🟢 JSON Shape
ProductSchema.set("toJSON", { virtuals: true, versionKey: false });
ProductSchema.set("toObject", { virtuals: true });

//* 🟢 Model Registration
const OptionCatalog =
  mongoose.models.OptionCatalog ||
  mongoose.model("OptionCatalog", OptionCatalogSchema);
const Product =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);

//? 🔵 Export Models
module.exports = { Product, OptionCatalog };
