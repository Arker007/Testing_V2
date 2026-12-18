/**
 * Inquiry Repository
 * Database operations for inquiries and contact messages.
 */
const { db } = require("../../database/database");

class InquiryRepository {
  /**
   * Insert product inquiry.
   */
  async createInquiry({ productId, name, email, phone, message }) {
    const sql = `INSERT INTO inquiries (product_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?)`;
    return new Promise((resolve, reject) => {
      db.run(
        sql,
        [productId ?? null, name ?? null, email ?? null, phone ?? null, message ?? null],
        function (err) {
          if (err) return reject(err);
          resolve({ lastID: this.lastID });
        }
      );
    });
  }

  /**
   * Insert contact message.
   */
  async createContactMessage({ name, email, subject, message }) {
    const sql = `INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)`;
    return new Promise((resolve, reject) => {
      db.run(
        sql,
        [name ?? null, email ?? null, subject ?? null, message ?? null],
        function (err) {
          if (err) return reject(err);
          resolve({ lastID: this.lastID });
        }
      );
    });
  }

  /**
   * Get all contact messages.
   */
  async findAllContactMessages(limit = 100, offset = 0) {
    return new Promise((resolve, reject) => {
      db.all(
        "SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?",
        [limit, offset],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });
  }

  /**
   * Get paginated combined feed of product inquiries and contact messages via SQL UNION ALL.
   */
  async findAllCombined(limit = 100, offset = 0) {
    const safeLimit = Math.max(0, Number(limit) || 100);
    const safeOffset = Math.max(0, Number(offset) || 0);
    const branchLimit = safeLimit + safeOffset;

    const countSql = `
      SELECT
        (SELECT COUNT(*) FROM inquiries) +
        (SELECT COUNT(*) FROM contact_messages) AS total
    `;

    const unionSql = `
      SELECT * FROM (
        SELECT * FROM (
          SELECT
            i.id,
            i.product_id,
            i.name,
            i.email,
            i.phone,
            NULL AS subject,
            i.message,
            i.created_at,
            p.name AS product_name,
            'product_inquiry' AS source
          FROM inquiries i
          LEFT JOIN products p ON i.product_id = p.id
          ORDER BY i.created_at DESC, i.id DESC
          LIMIT ?
        )
        UNION ALL
        SELECT * FROM (
          SELECT
            cm.id,
            NULL AS product_id,
            cm.name,
            cm.email,
            NULL AS phone,
            cm.subject,
            cm.message,
            cm.created_at,
            cm.subject AS product_name,
            'contact_form' AS source
          FROM contact_messages cm
          ORDER BY cm.created_at DESC, cm.id DESC
          LIMIT ?
        )
      ) combined
      ORDER BY datetime(created_at) DESC, id DESC
      LIMIT ? OFFSET ?
    `;

    const countPromise = new Promise((resolve, reject) => {
      db.get(countSql, [], (err, row) => {
        if (err) return reject(err);
        resolve(Number(row?.total ?? 0));
      });
    });

    const rowsPromise = new Promise((resolve, reject) => {
      db.all(unionSql, [branchLimit, branchLimit, safeLimit, safeOffset], (err, rows) => {
        if (err) return reject(err);
        resolve(rows || []);
      });
    });

    const [total, rows] = await Promise.all([countPromise, rowsPromise]);
    return { rows, total };
  }

  /**
   * Get all product inquiries with product name.
   */
  async findAllInquiries(limit = 100, offset = 0) {
    return new Promise((resolve, reject) => {
      db.all(
        `
        SELECT i.*, p.name as product_name, 'product_inquiry' as source
        FROM inquiries i
        LEFT JOIN products p ON i.product_id = p.id
        ORDER BY i.created_at DESC, i.id DESC
        LIMIT ? OFFSET ?
        `,
        [limit, offset],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });
  }

  /**
   * Get all contact messages formatted as inquiry source.
   */
  async findAllContactMessagesAsInquiries(limit = 100, offset = 0) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT id, name, email, subject as product_name, message, created_at, 'contact_form' as source FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        [limit, offset],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });
  }

  /**
   * Delete contact message by ID.
   */
  async deleteContactMessage(id) {
    return new Promise((resolve, reject) => {
      db.run("DELETE FROM contact_messages WHERE id = ?", [id], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  }

  /**
   * Delete inquiry by ID.
   */
  async deleteInquiry(id) {
    return new Promise((resolve, reject) => {
      db.run("DELETE FROM inquiries WHERE id = ?", [id], function (err) {
        if (err) return reject(err);
        resolve({ changes: this.changes });
      });
    });
  }
}

module.exports = new InquiryRepository();
