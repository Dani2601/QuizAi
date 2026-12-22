/** @type {import("jest").Config} */
module.exports = {
  preset: "jest-expo",
  // Use Lucide's CommonJS entry in Jest without changing Metro resolution.
  moduleNameMapper: {
    "^lucide-react-native$": require.resolve("lucide-react-native"),
  },
  testMatch: ["<rootDir>/tests/**/*.test.[jt]s?(x)"],
};
