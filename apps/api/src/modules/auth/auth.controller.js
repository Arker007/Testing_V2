/**
 * Auth Controller
 * HTTP request/response handling for auth endpoints.
 */
const authService = require("./auth.service");
const { AUTH_COOKIE_NAME, TOKEN_TTL_MS } = require("../../infrastructure/security");
const { env } = require("../../config/env");

function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(env.IS_PROD),
    path: "/api",
    maxAge: TOKEN_TTL_MS,
  };
}

class AuthController {
  /**
   * POST /api/auth/login
   */
  async login(req, res, next) {
    try {
      const { username, password } = req.validated ?? req.body;
      const result = await authService.login(username, password);

      if (!result.success) {
        return res
          .status(result.status || 401)
          .json({ success: false, message: result.message });
      }

      res.cookie(AUTH_COOKIE_NAME, result.token, getSessionCookieOptions());
      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/auth/logout
   */
  async logout(req, res) {
    const opts = getSessionCookieOptions();
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: opts.httpOnly,
      sameSite: opts.sameSite,
      secure: opts.secure,
      path: opts.path,
    });
    res.json({ success: true });
  }

  /**
   * PUT /api/auth/password
   */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.validated ?? req.body;

      const result = await authService.changePassword(
        req.user?.username,
        currentPassword,
        newPassword
      );

      if (result.error) {
        return res.status(result.status || 401).json({ error: result.error });
      }

      if (result.token) {
        res.cookie(AUTH_COOKIE_NAME, result.token, getSessionCookieOptions());
      }

      res.json(result);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/auth/me
   */
  async getMe(req, res, next) {
    try {
      const result = await authService.getMe(req.user);

      if (result.error) {
        return res.status(result.status || 401).json({ error: result.error });
      }

      res.json(result.data);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AuthController();
