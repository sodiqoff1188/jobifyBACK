const checkRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ message: "Sizda bunday huquq yo'q (Forbidden)" });
    }
    next();
  };
};