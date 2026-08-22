// Ye custom Error class hai jo humein har jagah consistent errors throw karne deti hai
// Normal 'new Error("msg")' mein statusCode nahi hota - ye class usko add karti hai
class AppError extends Error {
  constructor(message, statusCode, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors; // validation errors ka array (field + message), agar ho
    this.isOperational = true; // batata hai ye "expected" error hai (jaise 404), crash bug nahi

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
