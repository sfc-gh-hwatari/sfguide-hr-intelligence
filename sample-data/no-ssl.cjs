// Preloaded for scripts/setup_score_standards.js: the original connects with TLS
// (Snowflake Postgres), the local PGlite server used by build.mjs has none.
const pg = require("pg");
const Pool = pg.Pool;
pg.Pool = class extends Pool {
  constructor(config) {
    super({ ...config, ssl: false });
  }
};
