import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './FAQPage.css';
 
function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [error, setError] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);
 
  useEffect(() => {
    const fetchFAQs = async () => {
      try {
        const response = await axios.get('https://localhost:7000/api/FAQs');
        console.log('✅ FAQs loaded from backend:', response.data);
        setFaqs(response.data);
        setError('');
      } catch (err) {
        console.error('❌ Failed to fetch FAQs:', err);
        setError('❌ Failed to fetch FAQs from server.');
        setFaqs([]);
      }
    };

    fetchFAQs();
  }, []);
 
  const toggleFaq = (faqId) => {
    setExpandedFaq(expandedFaq === faqId ? null : faqId);
  };
 
  return (
    <div className="faq-page">
      {/* Header Section */}
      <div className="faq-header">
        <div className="header-content">
          <h1 className="faq-title">Frequently Asked Questions</h1>
          <p className="faq-subtitle">Find answers to common questions about our healthcare platform</p>
        </div>
        <div className="header-icon">❓</div>
      </div>
 
      {/* Content Section */}
      <div className="faq-content">
        {error && (
          <div className="error-card">
            <div className="error-icon">⚠️</div>
            <p className="error-message">{error}</p>
          </div>
        )}
 
        {faqs.length === 0 && !error ? (
          <div className="no-results">
            <div className="no-results-icon">🤷♂️</div>
            <h3>No FAQs Found</h3>
            <p>Check back later for frequently asked questions.</p>
          </div>
        ) : (
          <div className="faq-grid">
            {faqs.map((faq, index) => (
              <div
                key={faq.faqId}
                className={`faq-card ${expandedFaq === faq.faqId ? 'expanded' : ''}`}
                onClick={() => toggleFaq(faq.faqId)}
              >
                <div className="faq-card-header">
                  <div className="question-number">Q{index + 1}</div>
                  <h3 className="faq-question">{faq.question}</h3>
                  <div className="expand-icon">
                    {expandedFaq === faq.faqId ? '−' : '+'}
                  </div>
                </div>
               
                <div className={`faq-answer ${expandedFaq === faq.faqId ? 'show' : ''}`}>
                  <div className="answer-content">
                    <div className="answer-icon">💡</div>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
 
        {/* Help Section */}
        <div className="help-section">
          <div className="help-card">
            <div className="help-icon">🆘</div>
            <h3>Still Need Help?</h3>
            <p>Can't find what you're looking for? Our support team is here to help.</p>
            <button className="contact-btn">Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  );
}
 
export default FAQ;