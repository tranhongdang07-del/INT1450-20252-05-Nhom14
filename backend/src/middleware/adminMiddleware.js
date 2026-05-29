const adminMiddleware = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền truy cập',
    });
  }

  next();
};

const fieldOwnerMiddleware = (req, res, next) => {
  if (req.userRole !== 'field_owner' && req.userRole !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Chỉ chủ sân mới có thể truy cập',
    });
  }

  next();
};

module.exports = {
  adminMiddleware,
  fieldOwnerMiddleware,
};
