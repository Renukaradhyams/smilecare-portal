const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

/**
 * Enhanced login using centralized user_credentials table
 */
const login = async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    console.warn('auth.warn: Missing login fields:', { hasEmail: !!email, hasPassword: !!password, hasRole: !!role });
    return res.status(400).json({ success: false, message: 'Email, password, and role are required' });
  }

  try {
    // Standardize role for lookup
    const lookupRole = role.toLowerCase() === 'staff' ? 'staff' : role.toLowerCase();

    // Use the centralized user_credentials table
    const [rows] = await pool.query(
      'SELECT * FROM user_credentials WHERE username = ? AND role = ? LIMIT 1',
      [email, lookupRole]
    );

    if (rows.length === 0) {
      console.warn('auth.warn: User not found in credentials table:', { email, lookupRole });
      
      // Secondary check: does the email exist for ANY role?
      const [allRoles] = await pool.query('SELECT role FROM user_credentials WHERE username = ?', [email]);
      const rolesFound = allRoles.map(r => r.role).join(', ');
      
      const errorMessage = allRoles.length > 0 
        ? `User found but not as '${lookupRole}'. Roles found for this email: ${rolesFound}`
        : `User not found: ${email}`;
        
      return res.status(400).json({ success: false, message: errorMessage });
    }

    const cred = rows[0];
    
    // Compare password
    const isMatch = await bcrypt.compare(password, cred.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    // Fetch user profile based on role
    let profile = { id: cred.userId, name: cred.username, email: cred.username };
    
    if (lookupRole === 'admin') {
      const [p] = await pool.query('SELECT * FROM admins WHERE id = ?', [cred.userId]);
      if (p.length > 0) profile = p[0];
    } else if (lookupRole === 'doctor') {
      const [p] = await pool.query('SELECT * FROM doctors WHERE id = ?', [cred.userId]);
      if (p.length > 0) profile = p[0];
    } else if (lookupRole === 'staff') {
      const [p] = await pool.query('SELECT * FROM receptionists WHERE id = ?', [cred.userId]);
      if (p.length > 0) profile = p[0];
    } else if (lookupRole === 'pharmacist') {
      const [p] = await pool.query('SELECT * FROM pharmacists WHERE id = ?', [cred.userId]);
      if (p.length > 0) profile = p[0];
    }

    const token = jwt.sign(
      { id: cred.userId, role: cred.role, username: cred.username },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '24h' }
    );

    const roleKey = role === 'staff' ? 'staff' : role;
    
    return res.json({
      success: true,
      token,
      [roleKey]: profile
    });
  } catch (error) {
    console.error(`auth.error: ${role} login failed:`, error);
    return res.status(500).json({ success: false, message: `Internal login error: ${error.message}` });
  }
};

module.exports = { login };
