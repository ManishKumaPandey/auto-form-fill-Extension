const Selectors = {

  httpbin: {
    name: 'input[name="custname"]',
    phone: 'input[name="custtel"]',
    email: 'input[name="custemail"]'
  },

  github: {
    email: '#login_field',
    password: '#password'
  },

  default: {
    email: [
      'input[type="email"]',
      'input[name*="email"]'
    ],
    name: [
      'input[name*="name"]'
    ],
    phone: [
      'input[type="tel"]',
      'input[name*="phone"]',
      'input[name*="tel"]'
    ]
  }
};