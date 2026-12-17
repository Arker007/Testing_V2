/**
 * Auth Repository
 * Database operations for users table.
 */
const { db, getRawClient } = require("../../database/database");

class AuthRepository {
  /**
   * Find a user by username.
   */
  async findByUsername(username) {
    return new Promise((resolve, reject) => {
      db.get(
        "SELECT id, username, password, role, COALESCE(token_version, 0) AS token_version FROM users WHERE username = ?",
        [username],
        (err, user) => {
          if (err) return reject(err);
          resolve(user || null);
        }
      );
    });
  }

  /**
   * Fetch current token_version if the DB client is initialized.
   * Returns null when DB is unavailable or user does not exist.
   */
  async getTokenVersionIfAvailable(username) {
    if (!getRawClient || !getRawClient()) {
      return null;
    }
    return new Promise((resolve, reject) => {
      db.get(
        "SELECT COALESCE(token_version, 0) AS token_version FROM users WHERE username = ?",
        [username],
        (err, row) => {
          if (err) return reject(err);
          resolve(row ? Number(row.token_version ?? 0) : null);
        }
      );
    });
  }

  /**
   * Update user password by username and bump token_version to revoke older sessions.
   */
  async updatePassword(username, hashedPassword) {
    return new Promise((resolve, reject) => {
      db.run(
        "UPDATE users SET password = ?, token_version = COALESCE(token_version, 0) + 1 WHERE username = ?",
        [hashedPassword, username],
        function (err) {
          if (err) return reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }
}

module.exports = new AuthRepository();
