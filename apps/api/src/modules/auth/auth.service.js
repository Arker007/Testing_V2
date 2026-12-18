/**
 * Auth Service
 * Business logic for user authentication and password updates.
 */
const authRepository = require("./auth.repository");
let bcryptLib = null;
function getBcrypt() {
  if (!bcryptLib) bcryptLib = require("bcryptjs");
  return bcryptLib;
}
const authMapper = require("./auth.mapper");
const { env } = require("../../config/env");
const { createAuthToken } = require("../../infrastructure/security");
const { invalidate } = require("../../infrastructure/cache/cache");

class AuthService {
  /**
   * Authenticate user login credentials.
   */
  async login(username, password) {
    if (env.IS_PROD && !env.AUTH_SECRET_CONFIGURED) {
      return {
        success: false,
        status: 503,
        message: "Admin authentication is unavailable until AUTH_TOKEN_SECRET or JWT_SECRET is configured.",
      };
    }

    const user = await authRepository.findByUsername(username);
    if (!user) {
      return { success: false, status: 401, message: "Invalid credentials" };
    }

    const isMatch = await new Promise((resolve, reject) => {
      getBcrypt().compare(password, user.password, (err, match) => {
        if (err) return reject(err);
        resolve(match);
      });
    });

    if (!isMatch) {
      return { success: false, status: 401, message: "Invalid credentials" };
    }

    const tokenVersion = Number(user.token_version ?? 0);
    const token = createAuthToken(user.username, user.role || "admin", tokenVersion);
    const domainUser = authMapper.toDomain(user);

    return {
      success: true,
      token,
      user: { username: domainUser.username, role: domainUser.role },
    };
  }

  /**
   * Change user password and revoke prior tokens via token_version increment.
   */
  async changePassword(username, currentPassword, newPassword) {
    if (!username) {
      return { error: "Unauthorised", status: 401 };
    }

    const user = await authRepository.findByUsername(username);
    if (!user) {
      return { error: "User not found", status: 401 };
    }

    const isMatch = await new Promise((resolve, reject) => {
      getBcrypt().compare(currentPassword, user.password, (err, match) => {
        if (err) return reject(err);
        resolve(match);
      });
    });

    if (!isMatch) {
      return { error: "Current password is incorrect", status: 401 };
    }

    const hashedPassword = await new Promise((resolve, reject) => {
      getBcrypt().hash(newPassword, 10, (err, hash) => {
        if (err) return reject(err);
        resolve(hash);
      });
    });

    await authRepository.updatePassword(username, hashedPassword);
    invalidate(`auth_tv:${username}`);

    const updated = await authRepository.findByUsername(username);
    const nextVersion = Number(updated?.token_version ?? Number(user.token_version ?? 0) + 1);
    const token = createAuthToken(user.username, user.role || "admin", nextVersion);

    return { success: true, token };
  }

  /**
   * Format authenticated user details.
   */
  async getMe(user) {
    if (!user || !user.username) {
      return { error: "Unauthorised", status: 401 };
    }
    return { data: { username: user.username, role: user.role || "admin" } };
  }
}

module.exports = new AuthService();
