import React from 'react';

function ConfirmationMessage({ message }) {
  return message ? <p className="message">{message}</p> : null;
}

export default ConfirmationMessage;