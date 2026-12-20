import { DataTypes } from "sequelize";
import sequelize from "./index.js";

// sequelize.sync() creates missing tables and indexes, but never adds columns to existing tables.
// Columns introduced after the first deployment are added here (idempotent, safe to run on every start).
const addColumnIfMissing = async (table, column, definition) => {
    const queryInterface = sequelize.getQueryInterface();
    const existing = await queryInterface.describeTable(table);
    if (existing[column]) return;
    await queryInterface.addColumn(table, column, definition);
    console.log(`Added column ${table}.${column}`);
};

export default async function migrate() {
    await addColumnIfMissing("Users", "tokenVersion", {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    });
}
