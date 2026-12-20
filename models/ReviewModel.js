import sequelize from "../db/index.js";
import { DataTypes } from "sequelize";

const Review = sequelize.define("Review", {
    placeName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    placeId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    comment: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    indexes: [{ fields: ["placeId"] }, { fields: ["userId"] }],
});

export default Review;
