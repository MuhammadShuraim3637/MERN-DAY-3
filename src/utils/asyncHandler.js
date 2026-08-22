// Ye function har controller ke andar try-catch likhne se bachata hai
// Agar controller ke andar (async function) koi error/promise reject ho,
// ye automatically use pakad ke next(error) tak bhej deta hai -> errorHandler.js tak pohanchta hai
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;