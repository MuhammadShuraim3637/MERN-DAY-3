// Ye poore app ka LAST middleware hai - jahan bhi koi error throw/next(error) ho,
// wo yahan aakar catch hoti hai aur ek CONSISTENT format mein client ko jaati hai
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  // ---- Prisma ke common error codes ko user-friendly messages mein badalna ----
  // P2002: Unique constraint fail hui (jaise duplicate email/name)
  if (err.code === 'P2002') {
    statusCode = 409;
    message = `A record with this ${err.meta?.target?.join(', ') || 'value'} already exists`;
  }

  // P2025: Jis record ko update/delete karna tha wo mila hi nahi
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }

  // P2003: Foreign key wrong hai (jaise kisi non-existent user_id ko link karne ki koshish)
  if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference - related record does not exist';
  }

  // ---- Response bhejna ----
  res.status(statusCode).json({
    success: false,
    message,
    errors,
    // production mein stack trace kabhi client ko nahi bhejte - security risk hai
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
