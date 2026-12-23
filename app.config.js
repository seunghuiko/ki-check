// Extends app.json. For the GitHub Pages build, EXPO_BASE_URL sets the sub-path (e.g. /ki-check);
// local development keeps serving from the root.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
});
