import React from 'react';

const Footer = () => (
  <footer className="bg-light text-center text-lg-start mt-auto py-3 border-top" style={{zIndex: 100, width: '100%'}}>
    <div className="container text-center">
      <span className="text-muted">&copy; {new Date().getFullYear()} Civil Registry. All rights reserved.</span>
    </div>
  </footer>
);

export default Footer;
