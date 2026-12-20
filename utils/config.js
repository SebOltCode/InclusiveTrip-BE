const MIN_SECRET_LENGTH = 32;

// Stops the server early when the configuration would make it insecure or broken
const checkConfig = () => {
    const missing = ["PG_URI", "JWT_SECRET", "FRONTEND_URL", "BASE_URL"].filter((key) => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`Missing environment variables: ${missing.join(", ")}`);
    }

    if (process.env.JWT_SECRET.length < MIN_SECRET_LENGTH) {
        const message = `JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long ` +
            `(generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))")`;
        if (process.env.NODE_ENV === "production") throw new Error(message);
        console.warn(`Warning: ${message}`);
    }

    if (process.env.NODE_ENV !== "production") {
        console.warn("Note: NODE_ENV is not 'production' - the auth cookie is sent without the Secure flag.");
    }
};

// Runs on import, so index.js can check the config before anything connects to the database
checkConfig();
