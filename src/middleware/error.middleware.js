function errorHandler(err, req, res, next) {
    console.error("[API Error]:", err);
    res.status(err.status || 500).json({
        error: {
            code: err.code || "INTERNAL_SERVER_ERROR",
            message: err.message || "Unexpected server error."
        }
    });
}

module.exports = errorHandler;