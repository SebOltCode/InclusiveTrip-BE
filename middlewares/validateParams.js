// Route parameters that must be positive integers. Without this check a value like "abc"
// reaches the database and ends in a 500 error instead of a 400.
const MAX_DIGITS = 20; // OSM ids (placeId) are large numbers

export const numericParam = (req, res, next, value, name) => {
    if (new RegExp(`^\\d{1,${MAX_DIGITS}}$`).test(value)) return next();
    res.status(400).json({ message: `${name} must be a number` });
};

// Registers the check for every given parameter name on a router
export const validateNumericParams = (router, ...names) => {
    for (const name of names) router.param(name, numericParam);
};
