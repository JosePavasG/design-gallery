// Stand-in for better-sqlite3 on boards where its native module cannot load
// (it needs glibc 2.29; Debian 10 has 2.28). It maps the small part of the
// better-sqlite3 API this application uses onto node:sqlite, built into Node 22.
"use strict";
const { DatabaseSync } = require("node:sqlite");

class Database {
  constructor(path) {
    this._db = new DatabaseSync(path);
  }
  pragma(text) {
    return this._db.prepare("PRAGMA " + text).all();
  }
  exec(sql) {
    this._db.exec(sql);
    return this;
  }
  prepare(sql) {
    return this._db.prepare(sql); // statements offer run(), get() and all(), like better-sqlite3
  }
  close() {
    this._db.close();
  }
}

module.exports = Database;
module.exports.default = Database;
