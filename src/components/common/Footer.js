import React from 'react';
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="common-footer">
      <div className="footer-content">
        {/* Contact Section */}
        <div className="footer-section contact-section">
          <h4>Contact Us</h4>
          <p>Email: support@doctorportal.com</p>
          <p>Phone: +91 98765 43210</p>
          <p>Address: 123 Health Street, Chennai, India</p>
        </div>

        {/* MedCare Links */}
        <div className="footer-section">
          <h4>MedCare</h4>
          <ul>
            <li><a href="/about">About</a></li>
            <li><a href="/blog">Blog</a></li>
          </ul>
        </div>

        {/* Help & Support */}
        <div className="footer-section">
          <h4>Help & Support</h4>
          <ul>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/support">Support</a></li>
          </ul>
        </div>

        {/* Social Media */}
        <div className="footer-section">
          <h4>Follow Us</h4>
          <div className="social-icons">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FaFacebookF />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FaTwitter />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <FaLinkedinIn />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 MedCare | All Rights Reserved</p>
      </div>
    </footer>
  );
};

export default Footer;
