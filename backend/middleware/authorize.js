// Role-based guard: returns 403 if req.user.role is not in the allowed roles.
// Must run after authGuard.
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden: insufficient role' });
    }
    next();
  };
}

module.exports = authorize;
