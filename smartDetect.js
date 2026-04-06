function smartFind(field) {

  if (field === "email") {
    return document.querySelector('input[type="email"]');
  }

  if (field === "phone") {
    return document.querySelector('input[type="tel"]');
  }

  if (field === "name") {
    return document.querySelector('input[name*="name"]');
  }

  return null;
}