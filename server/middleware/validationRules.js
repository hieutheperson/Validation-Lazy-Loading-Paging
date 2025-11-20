const { body, validationResult } = require('express-validator');

const usernameValidation = body('username')
  .trim()
  .notEmpty().withMessage('Tên người dùng là bắt buộc')
  .isLength({ min: 3 }).withMessage('Tên người dùng phải có ít nhất 3 ký tự')
  .matches(/^[a-zA-Z0-9_]+$/).withMessage('Tên người dùng chỉ được chứa chữ cái, số và dấu gạch dưới');

const emailValidation = body('email')
  .trim()
  .notEmpty().withMessage('Email là bắt buộc')
  .isEmail().withMessage('Email không hợp lệ')
  .normalizeEmail();

const passwordValidation = body('password')
  .notEmpty().withMessage('Mật khẩu là bắt buộc')
  .isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự');

const confirmPasswordValidation = body('confirmPassword')
  .notEmpty().withMessage('Xác nhận mật khẩu là bắt buộc')
  .custom((value, { req }) => value === req.body.password)
  .withMessage('Mật khẩu xác nhận không khớp');

const tokenValidation = body('token')
  .trim()
  .notEmpty().withMessage('Token là bắt buộc');

const otpCodeValidation = body('code')
  .trim()
  .notEmpty().withMessage('Mã OTP là bắt buộc')
  .isLength({ min: 6, max: 6 }).withMessage('Mã OTP phải có 6 ký tự')
  .matches(/^[0-9]+$/).withMessage('Mã OTP chỉ gồm chữ số');

const registerValidation = [
  usernameValidation,
  emailValidation,
  passwordValidation,
  confirmPasswordValidation
];

const loginValidation = [
  emailValidation,
  passwordValidation
];

const resendOtpValidation = [
  emailValidation
];

const verifyOtpValidation = [
  emailValidation,
  otpCodeValidation
];

const forgotPasswordValidation = [
  emailValidation
];

const resetPasswordValidation = [
  tokenValidation,
  passwordValidation,
  confirmPasswordValidation
];

const productCreateValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Tên sản phẩm là bắt buộc'),
  body('categoryId')
    .trim()
    .notEmpty().withMessage('Danh mục là bắt buộc')
    .isMongoId().withMessage('Danh mục không hợp lệ'),
  body('description')
    .trim()
    .notEmpty().withMessage('Mô tả sản phẩm là bắt buộc'),
  body('attributes')
    .isObject().withMessage('Thuộc tính sản phẩm là bắt buộc'),
  body('attributes.brand')
    .trim()
    .notEmpty().withMessage('Thương hiệu là bắt buộc'),
  body('attributes.gender')
    .trim()
    .notEmpty().withMessage('Giới tính là bắt buộc'),
  body('attributes.origin')
    .trim()
    .notEmpty().withMessage('Xuất xứ là bắt buộc'),
  body('attributes.concentration')
    .trim()
    .notEmpty().withMessage('Nồng độ là bắt buộc'),
  body('attributes.style')
    .trim()
    .notEmpty().withMessage('Phong cách là bắt buộc'),
  body('images')
    .isArray({ min: 1 }).withMessage('Danh sách ảnh là bắt buộc'),
  body('images.*')
    .isString().withMessage('Đường dẫn ảnh không hợp lệ')
    .bail()
    .notEmpty().withMessage('Đường dẫn ảnh không được để trống'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái không hợp lệ'),
];

const productUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Tên sản phẩm không được để trống'),
  body('categoryId')
    .optional()
    .trim()
    .notEmpty().withMessage('Danh mục không được để trống')
    .isMongoId().withMessage('Danh mục không hợp lệ'),
  body('description')
    .optional()
    .trim()
    .notEmpty().withMessage('Mô tả sản phẩm không được để trống'),
  body('attributes')
    .optional()
    .isObject().withMessage('Thuộc tính sản phẩm phải là một đối tượng'),
  body('attributes.brand')
    .optional()
    .trim()
    .notEmpty().withMessage('Thương hiệu không được để trống'),
  body('attributes.gender')
    .optional()
    .trim()
    .notEmpty().withMessage('Giới tính không được để trống'),
  body('attributes.origin')
    .optional()
    .trim()
    .notEmpty().withMessage('Xuất xứ không được để trống'),
  body('attributes.concentration')
    .optional()
    .trim()
    .notEmpty().withMessage('Nồng độ không được để trống'),
  body('attributes.style')
    .optional()
    .trim()
    .notEmpty().withMessage('Phong cách không được để trống'),
  body('images')
    .optional()
    .isArray({ min: 1 }).withMessage('Danh sách ảnh phải là một mảng'),
  body('images.*')
    .optional()
    .isString().withMessage('Đường dẫn ảnh không hợp lệ')
    .bail()
    .notEmpty().withMessage('Đường dẫn ảnh không được để trống'),
  body('isActive')
    .optional()
    .isBoolean().withMessage('Trạng thái không hợp lệ'),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formattedErrors = errors.array().map((error) => error.msg);
  return res.status(400).json({ errors: formattedErrors });
};

module.exports = {
  registerValidation,
  loginValidation,
  resendOtpValidation,
  verifyOtpValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  productCreateValidation,
  productUpdateValidation,
  handleValidationErrors,
  categoryCreateValidation: [
    body('name')
      .trim()
      .notEmpty().withMessage('Tên danh mục là bắt buộc')
  ],
  categoryUpdateValidation: [
    body('name')
      .trim()
      .notEmpty().withMessage('Tên danh mục là bắt buộc')
  ]
};

